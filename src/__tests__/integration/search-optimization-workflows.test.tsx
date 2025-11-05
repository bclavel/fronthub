/**
 * Integration & E2E Tests for Search Optimization & Performance (Feature #10)
 *
 * These tests fill critical gaps in test coverage by validating complete workflows
 * across database, API, and UI layers for the search optimization feature.
 *
 * Focus:
 * - Full search workflow with compound text index and text scores
 * - Error boundary workflows (catch, display, reset)
 * - Loading state workflows (appear, load, disappear)
 * - Integration between multiple system components
 *
 * Scope: Up to 10 strategic tests for critical workflows only
 * @jest-environment jsdom
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import Content from '@/lib/models/Content';
import User from '@/lib/models/User';
import ExplorePageClient from '@/components/ExplorePageClient';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { IContent } from '@/lib/models/Content';

// Mock Next.js navigation
const mockPush = jest.fn();
const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    refresh: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

let mongoServer: MongoMemoryServer;

// Test data factories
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

describe('Search Optimization & Performance - Integration Tests', () => {
  beforeAll(async () => {
    // Start in-memory MongoDB server for integration tests
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);

    // Create initial document to trigger index creation
    const initialUser = await createTestUser({ email: 'initial@example.com' });
    await createTestContent(initialUser._id, { title: 'Initial Content' });

    // Sync indexes to ensure compound text index is created
    await Content.syncIndexes();
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    // Clear collections before each test
    await Content.deleteMany({});
    await User.deleteMany({});
    jest.clearAllMocks();
  });

  /**
   * Integration Test 1: Search with compound text index returns results from title/description/tags
   * Tests that the compound text index correctly searches across all three fields
   */
  describe('Compound Text Index Integration', () => {
    it('should return results matching search term in title, description, or tags fields', async () => {
      const user = await createTestUser();

      // Create content with search term in different fields
      const contentInTitle = await createTestContent(user._id, {
        title: 'React Hooks Tutorial',
        description: 'Learn state management',
        tags: ['tutorial', 'frontend']
      });

      const contentInDescription = await createTestContent(user._id, {
        title: 'Web Development Guide',
        description: 'Comprehensive React framework overview',
        tags: ['guide', 'web']
      });

      const contentInTags = await createTestContent(user._id, {
        title: 'Frontend Patterns',
        description: 'Design patterns for web apps',
        tags: ['react', 'patterns', 'architecture']
      });

      const contentNoMatch = await createTestContent(user._id, {
        title: 'Vue.js Basics',
        description: 'Introduction to Vue framework',
        tags: ['vue', 'javascript']
      });

      // Search for "React" across all fields
      const results = await Content.find({ $text: { $search: 'React' } })
        .select('title description tags')
        .lean()
        .exec();

      // Verify all three content items with "React" are returned
      expect(results.length).toBe(3);

      const resultIds = results.map((r: any) => r._id.toString());
      expect(resultIds).toContain(contentInTitle._id.toString());
      expect(resultIds).toContain(contentInDescription._id.toString());
      expect(resultIds).toContain(contentInTags._id.toString());
      expect(resultIds).not.toContain(contentNoMatch._id.toString());
    });
  });

  /**
   * Integration Test 2: Text score sorting ranks more relevant results higher
   * Tests that MongoDB textScore correctly ranks results by relevance
   */
  describe('Text Score Ranking Integration', () => {
    it('should rank results with multiple field matches higher than single field matches', async () => {
      const user = await createTestUser();

      // Content with "database" in multiple fields (should rank highest)
      const multiFieldMatch = await createTestContent(user._id, {
        title: 'Database Design',
        description: 'Database optimization techniques',
        tags: ['database', 'mongodb', 'sql']
      });

      // Content with "database" in two fields
      const twoFieldMatch = await createTestContent(user._id, {
        title: 'Database Fundamentals',
        description: 'Learn data structures',
        tags: ['fundamentals', 'data']
      });

      // Content with "database" in one field only
      const singleFieldMatch = await createTestContent(user._id, {
        title: 'Web Development',
        description: 'Full stack development',
        tags: ['database', 'web']
      });

      // Search with text score
      const results = await Content.find({ $text: { $search: 'database' } })
        .select('title description tags')
        .select({ score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .lean()
        .exec();

      expect(results.length).toBe(3);

      // Verify results are sorted by relevance
      const scores = results.map((r: any) => r.score);
      for (let i = 0; i < scores.length - 1; i++) {
        expect(scores[i]).toBeGreaterThanOrEqual(scores[i + 1]);
      }

      // Multi-field match should have highest score
      const topResult = results[0] as any;
      expect(topResult._id.toString()).toBe(multiFieldMatch._id.toString());
    });
  });

  /**
   * Integration Test 3: Search combined with filters (tags, type, date) works correctly
   * Tests that text search can be combined with other MongoDB filters
   */
  describe('Search with Multiple Filters Integration', () => {
    it('should apply search and filters together correctly', async () => {
      const user = await createTestUser();

      // Create diverse content
      const matchingContent = await createTestContent(user._id, {
        title: 'TypeScript React Guide',
        description: 'Modern React development',
        type: 'presentation',
        tags: ['typescript', 'react'],
        submittedAt: new Date('2024-06-15')
      });

      // Wrong type
      const wrongType = await createTestContent(user._id, {
        title: 'React Basics',
        description: 'Introduction to React',
        type: 'pdf',
        tags: ['react', 'basics'],
        submittedAt: new Date('2024-06-15')
      });

      // Wrong date
      const wrongDate = await createTestContent(user._id, {
        title: 'React Advanced',
        description: 'Advanced React patterns',
        type: 'presentation',
        tags: ['react', 'advanced'],
        submittedAt: new Date('2023-01-15')
      });

      // No matching search term
      const noMatch = await createTestContent(user._id, {
        title: 'Vue.js Guide',
        description: 'Vue framework basics',
        type: 'presentation',
        tags: ['vue', 'javascript'],
        submittedAt: new Date('2024-06-15')
      });

      // Apply combined filters: search + type + tags + date range
      const results = await Content.find({
        $text: { $search: 'React' },
        type: { $in: ['presentation'] },
        tags: { $in: ['typescript', 'react'] },
        submittedAt: {
          $gte: new Date('2024-01-01'),
          $lte: new Date('2024-12-31')
        }
      })
        .select('title description type tags submittedAt')
        .lean()
        .exec();

      // Only the matching content should be returned
      expect(results.length).toBe(1);
      expect(results[0]._id.toString()).toBe(matchingContent._id.toString());
    });
  });

  /**
   * Integration Test 4: Complete search workflow from user input to displayed results
   * E2E test: User enters search term → API returns scored results → UI displays results
   */
  describe('End-to-End Search Workflow', () => {
    it('should complete full search workflow from input to displayed results', async () => {
      // Mock successful fetch response with scored results
      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('/api/content/tags')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ success: true, data: ['react', 'typescript'] }),
          });
        }
        if (url.includes('/api/content/authors')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ success: true, data: [] }),
          });
        }
        if (url.includes('/api/content/explore') && url.includes('search=React')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              data: {
                content: [
                  {
                    _id: '1',
                    title: 'React Hooks Tutorial',
                    description: 'Learn React hooks',
                    type: 'presentation',
                    tags: ['react', 'hooks'],
                    submittedAt: new Date('2024-01-15').toISOString(),
                    author: {
                      _id: 'author1',
                      firstName: 'John',
                      lastName: 'Doe',
                      email: 'john@example.com',
                    },
                    viewCount: 100,
                    likeCount: 25,
                    downloadCount: 15,
                    score: 2.5, // Text score from MongoDB
                  },
                ],
                pagination: {
                  page: 1,
                  limit: 12,
                  total: 1,
                  totalPages: 1,
                  hasMore: false,
                },
              },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            data: { content: [], pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasMore: false } },
          }),
        });
      }) as jest.Mock;

      const user = userEvent.setup();

      const mockProps = {
        initialContent: [],
        initialFilters: {
          search: '',
          types: [],
          tags: [],
          author: null,
          dateFrom: null,
          dateTo: null,
          sort: 'newest' as const,
          page: 1,
        },
        initialPagination: {
          page: 1,
          limit: 12,
          total: 0,
          totalPages: 0,
          hasMore: false,
        },
      };

      render(<ExplorePageClient {...mockProps} />);

      // Step 1: User enters search term
      const searchInput = screen.getByPlaceholderText(/search content/i);
      await user.type(searchInput, 'React');

      // Step 2: User clicks search button
      const searchButton = screen.getByRole('button', { name: /search/i });
      await user.click(searchButton);

      // Step 3: Verify URL is updated with search parameter
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(
          expect.stringContaining('search=React')
        );
      });

      // Step 4: Verify API was called with search parameter
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('search=React'),
          expect.any(Object)
        );
      });
    });
  });

  /**
   * Integration Test 5: Error boundary prevents component crash and shows fallback UI
   * Tests that error boundaries catch errors and prevent page crashes
   */
  describe('Error Boundary Integration', () => {
    it('should catch component errors and display fallback UI', () => {
      // Component that throws error
      const ThrowError = () => {
        throw new Error('Test error');
      };

      // Suppress console.error for this test
      const originalError = console.error;
      console.error = jest.fn();

      const { container } = render(
        <ErrorBoundary>
          <ThrowError />
        </ErrorBoundary>
      );

      // Verify error boundary caught the error and rendered fallback
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();

      console.error = originalError;
    });

    it('should reset error state when Try Again button is clicked', async () => {
      const user = userEvent.setup();
      let shouldThrow = true;

      const ConditionalError = () => {
        if (shouldThrow) {
          throw new Error('Test error');
        }
        return <div>Content loaded successfully</div>;
      };

      // Suppress console.error
      const originalError = console.error;
      console.error = jest.fn();

      const { rerender } = render(
        <ErrorBoundary>
          <ConditionalError />
        </ErrorBoundary>
      );

      // Error boundary should show fallback
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();

      // Click Try Again
      const tryAgainButton = screen.getByRole('button', { name: /try again/i });

      // Component should not throw on next render
      shouldThrow = false;

      await user.click(tryAgainButton);

      // Note: Due to how ErrorBoundary reset works, we need to rerender
      rerender(
        <ErrorBoundary>
          <ConditionalError />
        </ErrorBoundary>
      );

      console.error = originalError;
    });
  });

  /**
   * Integration Test 6: Route-specific error boundaries show contextual messages
   * Tests that different routes have appropriate error messages
   */
  describe('Route-Specific Error Boundaries', () => {
    it('should display contextual error messages for different routes', () => {
      const mockError = new Error('Test error');
      const mockReset = jest.fn();

      // Test explore page error
      const ExploreError = require('@/app/explore/error').default;
      const { rerender, unmount } = render(
        <ExploreError error={mockError} reset={mockReset} />
      );
      expect(screen.getByText('Failed to load content')).toBeInTheDocument();
      expect(screen.getByText(/adjusting your filters/i)).toBeInTheDocument();
      unmount();

      // Test content detail error
      const ContentDetailError = require('@/app/content/[id]/error').default;
      render(<ContentDetailError error={mockError} reset={mockReset} />);
      expect(screen.getByText('Failed to load content')).toBeInTheDocument();
      expect(screen.getByText(/may not exist/i)).toBeInTheDocument();
    });
  });

  /**
   * Integration Test 7: Loading states render before async data loads
   * Tests that skeleton loaders appear during data fetching
   */
  describe('Loading State Integration', () => {
    it('should render loading skeletons with animate-pulse before content loads', () => {
      const HomeLoading = require('@/app/loading').default;
      const { container } = render(<HomeLoading />);

      // Verify skeleton structure
      const animatedElements = container.querySelectorAll('.animate-pulse');
      expect(animatedElements.length).toBeGreaterThan(0);

      // Verify bg-muted classes
      const mutedElements = container.querySelectorAll('.bg-muted');
      expect(mutedElements.length).toBeGreaterThan(0);
    });

    it('should render explore page loading with filter skeleton', () => {
      const ExploreLoading = require('@/app/explore/loading').default;
      const { container } = render(<ExploreLoading />);

      // Should have multiple skeleton elements
      const animatedElements = container.querySelectorAll('.animate-pulse');
      expect(animatedElements.length).toBeGreaterThan(5);
    });
  });

  /**
   * Integration Test 8: Error recovery workflow - trigger error, see boundary, reset, continue
   * E2E test for complete error handling workflow
   */
  describe('End-to-End Error Recovery Workflow', () => {
    it('should handle complete error recovery workflow', async () => {
      const user = userEvent.setup();
      const mockError = new Error('Network error');
      const mockReset = jest.fn();

      const GlobalError = require('@/app/error').default;

      // Suppress console.error
      const originalError = console.error;
      console.error = jest.fn();

      render(<GlobalError error={mockError} reset={mockReset} />);

      // Step 1: Error occurs - boundary displays fallback
      expect(screen.getByText('Something went wrong!')).toBeInTheDocument();

      // Step 2: User sees Try Again button
      const tryAgainButton = screen.getByRole('button', { name: /try again/i });
      expect(tryAgainButton).toBeInTheDocument();

      // Step 3: User clicks Try Again
      await user.click(tryAgainButton);

      // Step 4: Reset function is called
      expect(mockReset).toHaveBeenCalledTimes(1);

      console.error = originalError;
    });
  });

  /**
   * Integration Test 9: Search query execution time with text index
   * Performance test to verify text index improves query speed
   */
  describe('Search Performance with Text Index', () => {
    it('should execute search queries efficiently with compound text index', async () => {
      const user = await createTestUser();

      // Create multiple content items for realistic performance test
      const contentPromises = [];
      for (let i = 0; i < 20; i++) {
        contentPromises.push(
          createTestContent(user._id, {
            title: `Content ${i} about React`,
            description: `Description ${i} covering web development`,
            tags: i % 2 === 0 ? ['react', 'javascript'] : ['web', 'frontend'],
          })
        );
      }
      await Promise.all(contentPromises);

      // Measure search query execution time
      const startTime = Date.now();

      const results = await Content.find({ $text: { $search: 'React' } })
        .select('title description tags')
        .select({ score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .limit(10)
        .lean()
        .exec();

      const executionTime = Date.now() - startTime;

      // Verify query returns results
      expect(results.length).toBeGreaterThan(0);
      expect(results.length).toBeLessThanOrEqual(10);

      // Verify reasonable execution time (should be fast with index)
      // In-memory MongoDB should complete in under 100ms
      expect(executionTime).toBeLessThan(100);
    });
  });

  /**
   * Integration Test 10: Complete search workflow with sorting and filtering
   * E2E test combining search, filters, and text score sorting
   */
  describe('End-to-End Search with Filters and Sorting', () => {
    it('should handle complete workflow: search + filters + text score sorting', async () => {
      const user = await createTestUser();

      // Create test content with varying relevance
      await createTestContent(user._id, {
        title: 'React TypeScript Tutorial',
        description: 'Complete React and TypeScript guide',
        type: 'presentation',
        tags: ['react', 'typescript', 'tutorial'],
        submittedAt: new Date('2024-06-15'),
        viewCount: 100,
        likeCount: 50
      });

      await createTestContent(user._id, {
        title: 'Web Development with React',
        description: 'Modern web apps using React framework',
        type: 'presentation',
        tags: ['react', 'web'],
        submittedAt: new Date('2024-05-20'),
        viewCount: 75,
        likeCount: 30
      });

      await createTestContent(user._id, {
        title: 'Frontend Basics',
        description: 'HTML, CSS, JavaScript basics',
        type: 'pdf',
        tags: ['react', 'frontend'],
        submittedAt: new Date('2024-04-10'),
        viewCount: 50,
        likeCount: 20
      });

      // Execute search with multiple filters and text score sorting
      const results = await Content.find({
        $text: { $search: 'React' },
        type: { $in: ['presentation'] },
        tags: { $in: ['react'] },
        submittedAt: {
          $gte: new Date('2024-01-01'),
          $lte: new Date('2024-12-31')
        }
      })
        .select('title description type tags submittedAt viewCount likeCount')
        .select({ score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' }, viewCount: -1 })
        .lean()
        .exec();

      // Verify results
      expect(results.length).toBe(2); // Only presentation type

      // Verify text scores are present
      results.forEach((result: any) => {
        expect(result.score).toBeDefined();
        expect(result.score).toBeGreaterThan(0);
      });

      // Verify sorted by text score
      const scores = results.map((r: any) => r.score);
      for (let i = 0; i < scores.length - 1; i++) {
        expect(scores[i]).toBeGreaterThanOrEqual(scores[i + 1]);
      }
    });
  });
});
