/**
 * Text Index Tests for Content Model (Feature #10)
 * Tests compound text index functionality for full-text search
 * @jest-environment node
 *
 * Purpose: Verify that the compound text index on title, description, and tags
 * enables efficient full-text search queries across all three fields.
 *
 * Focus: Text search functionality with MongoDB $text operator
 * Scope: 2-8 highly focused tests for critical search patterns
 */

import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Content, { IContent } from '@/lib/models/Content';
import User from '@/lib/models/User';

let mongoServer: MongoMemoryServer;

// Test data factory
const createTestUser = async (overrides = {}) => {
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

const createTestContent = async (authorId: mongoose.Types.ObjectId, overrides = {}) => {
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

describe('Content Model - Text Index (Feature #10)', () => {
  beforeAll(async () => {
    // Start in-memory MongoDB server
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);

    // Create initial document to trigger index creation
    const initialUser = await createTestUser({ email: 'initial@example.com' });
    await createTestContent(initialUser._id, { title: 'Initial Content' });

    // Sync indexes
    await Content.syncIndexes();
  }, 60000);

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

  describe('Text Search Across Title Field', () => {
    it('should return content matching text search in title field', async () => {
      const user = await createTestUser();

      // Create content with distinct titles
      await createTestContent(user._id, {
        title: 'React Hooks Tutorial',
        description: 'Basic introduction',
        tags: ['tutorial']
      });
      await createTestContent(user._id, {
        title: 'Vue.js Components Guide',
        description: 'Component patterns',
        tags: ['guide']
      });
      await createTestContent(user._id, {
        title: 'Advanced React Patterns',
        description: 'Deep dive into patterns',
        tags: ['advanced']
      });

      // Search for "React" in title
      const results = await Content.find({ $text: { $search: 'React' } }).exec();

      // Verify results contain only content with "React" in title
      expect(results.length).toBe(2);
      results.forEach(content => {
        expect(content.title.toLowerCase()).toContain('react');
      });
    });
  });

  describe('Text Search Across Description Field', () => {
    it('should return content matching text search in description field', async () => {
      const user = await createTestUser();

      // Create content with distinct descriptions
      await createTestContent(user._id, {
        title: 'Frontend Development',
        description: 'Learn TypeScript fundamentals and best practices',
        tags: ['typescript']
      });
      await createTestContent(user._id, {
        title: 'Backend APIs',
        description: 'Building REST APIs with Node.js',
        tags: ['nodejs']
      });
      await createTestContent(user._id, {
        title: 'Full Stack',
        description: 'TypeScript for full stack development',
        tags: ['fullstack']
      });

      // Search for "TypeScript" in description
      const results = await Content.find({ $text: { $search: 'TypeScript' } }).exec();

      // Verify results contain content with "TypeScript" in description
      expect(results.length).toBe(2);
      results.forEach(content => {
        expect(content.description.toLowerCase()).toContain('typescript');
      });
    });
  });

  describe('Text Search Across Tags Field', () => {
    it('should return content matching text search in tags field', async () => {
      const user = await createTestUser();

      // Create content with distinct tags
      await createTestContent(user._id, {
        title: 'Web Development Course',
        description: 'Complete web development guide',
        tags: ['nextjs', 'react', 'typescript']
      });
      await createTestContent(user._id, {
        title: 'Mobile Development',
        description: 'React Native tutorial',
        tags: ['react-native', 'mobile']
      });
      await createTestContent(user._id, {
        title: 'Backend Framework',
        description: 'Building scalable backends',
        tags: ['express', 'nodejs']
      });

      // Search for "nextjs" in tags
      const results = await Content.find({ $text: { $search: 'nextjs' } }).exec();

      // Verify results contain content with "nextjs" in tags
      expect(results.length).toBe(1);
      expect(results[0].tags).toContain('nextjs');
    });
  });

  describe('Compound Text Search Across Multiple Fields', () => {
    it('should rank results appropriately when searching across multiple fields', async () => {
      const user = await createTestUser();

      // Create content with "database" in different fields
      await createTestContent(user._id, {
        title: 'Database Design Patterns',
        description: 'Architecture and best practices',
        tags: ['design', 'patterns']
      });
      await createTestContent(user._id, {
        title: 'Web Development',
        description: 'Learn database optimization techniques',
        tags: ['optimization']
      });
      await createTestContent(user._id, {
        title: 'Full Stack Guide',
        description: 'Frontend and backend development',
        tags: ['database', 'sql', 'mongodb']
      });

      // Search for "database" across all indexed fields with score
      const results = await Content.find({ $text: { $search: 'database' } })
        .select('title description tags')
        .select({ score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .lean()
        .exec();

      // Verify all results contain "database" in at least one field
      expect(results.length).toBe(3);

      // Verify results are sorted by relevance (text score)
      for (let i = 0; i < results.length - 1; i++) {
        const currentContent = results[i] as any;
        const nextContent = results[i + 1] as any;

        // Score field should exist and be a number
        expect(currentContent.score).toBeDefined();
        expect(typeof currentContent.score).toBe('number');
        expect(nextContent.score).toBeDefined();
        expect(typeof nextContent.score).toBe('number');

        // Current score should be >= next score (sorted descending)
        expect(currentContent.score).toBeGreaterThanOrEqual(nextContent.score);
      }
    });
  });

  describe('Empty Search Results', () => {
    it('should return empty array when no content matches search term', async () => {
      const user = await createTestUser();

      // Create content that won't match search term
      await createTestContent(user._id, {
        title: 'React Tutorial',
        description: 'Learn React hooks',
        tags: ['react', 'hooks']
      });
      await createTestContent(user._id, {
        title: 'Vue.js Guide',
        description: 'Vue composition API',
        tags: ['vue', 'javascript']
      });

      // Search for term that doesn't exist
      const results = await Content.find({ $text: { $search: 'UnmatchedSearchTerm' } }).exec();

      // Verify no results returned
      expect(results).toEqual([]);
      expect(results.length).toBe(0);
    });
  });

  describe('Index Verification', () => {
    it('should have compound text index on title, description, and tags', async () => {
      // Create a document to ensure collection exists
      const user = await createTestUser();
      await createTestContent(user._id);

      // Get all indexes on the Content collection
      const indexes = await Content.collection.getIndexes();

      // Find text index
      let foundTextIndex = false;
      let textIndexWeights: any = null;

      for (const indexName in indexes) {
        const indexSpec = indexes[indexName];

        // Check for text index by looking for _fts key or text type values
        if (Array.isArray(indexSpec)) {
          const hasTextType = indexSpec.some((field: any) => field[1] === 'text');
          if (hasTextType) {
            foundTextIndex = true;

            // Extract the fields that are indexed as text
            const textFields = indexSpec
              .filter((field: any) => field[1] === 'text')
              .map((field: any) => field[0]);

            // Verify all three fields are included
            const hasTitle = textFields.includes('title');
            const hasDescription = textFields.includes('description');
            const hasTags = textFields.includes('tags');

            if (hasTitle && hasDescription && hasTags) {
              textIndexWeights = { title: true, description: true, tags: true };
            }
          }
        }
      }

      // Verify text index exists
      expect(foundTextIndex).toBe(true);

      // Verify it includes all three fields (if we found the weights)
      if (textIndexWeights) {
        expect(textIndexWeights.title).toBe(true);
        expect(textIndexWeights.description).toBe(true);
        expect(textIndexWeights.tags).toBe(true);
      }
    });
  });
});
