/**
 * Tests for GET /api/content/explore endpoint
 * Tests authentication, filtering, sorting, and pagination functionality
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/Content');

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;

describe('GET /api/content/explore', () => {
  const mockSession = {
    user: {
      id: 'user123',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectDB.mockResolvedValue(undefined as any);
  });

  /**
   * Test 1: Authenticated user can fetch content with filters
   */
  it('should return content for authenticated user', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockContent = [
      {
        _id: 'content1',
        title: 'Test Content',
        type: 'presentation',
        tags: ['react', 'typescript'],
        submittedAt: new Date('2024-01-15'),
        author: {
          _id: 'author1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
        },
        viewCount: 10,
        likeCount: 5,
        downloadCount: 3,
      },
    ];

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockContent),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(1);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest('http://localhost:3000/api/content/explore');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.content).toHaveLength(1);
    expect(data.data.pagination).toEqual({
      page: 1,
      limit: 12,
      total: 1,
      totalPages: 1,
      hasMore: false,
    });
  });

  /**
   * Test 2: Authentication requirement (401 when not authenticated)
   */
  it('should return 401 if user is not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/content/explore');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  /**
   * Test 3: Search query filters content correctly
   */
  it('should filter content by search query', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([]),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(0);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/content/explore?search=react'
    );
    await GET(request);

    expect(Content.find).toHaveBeenCalledWith(
      expect.objectContaining({
        $text: { $search: 'react' },
      })
    );
  });

  /**
   * Test 4: Type filter (single and multiple types)
   */
  it('should filter content by type', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([]),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(0);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    // Test single type
    const requestSingle = new NextRequest(
      'http://localhost:3000/api/content/explore?types=presentation'
    );
    await GET(requestSingle);

    expect(Content.find).toHaveBeenCalledWith(
      expect.objectContaining({
        type: { $in: ['presentation'] },
      })
    );

    // Test multiple types
    const requestMultiple = new NextRequest(
      'http://localhost:3000/api/content/explore?types=presentation,pdf'
    );
    await GET(requestMultiple);

    expect(Content.find).toHaveBeenCalledWith(
      expect.objectContaining({
        type: { $in: ['presentation', 'pdf'] },
      })
    );
  });

  /**
   * Test 5: Tag filter with OR logic (matches ANY selected tag)
   */
  it('should filter content by tags using OR logic', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([]),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(0);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/content/explore?tags=react,typescript'
    );
    await GET(request);

    // OR logic: matches content with ANY of the tags
    expect(Content.find).toHaveBeenCalledWith(
      expect.objectContaining({
        tags: { $in: ['react', 'typescript'] },
      })
    );
  });

  /**
   * Test 6: Pagination returns correct page and total
   */
  it('should return correct pagination data', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockContent = Array(12).fill({
      _id: 'content1',
      title: 'Test Content',
      type: 'presentation',
      tags: [],
      submittedAt: new Date(),
      author: {
        _id: 'author1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
      },
      viewCount: 10,
      likeCount: 5,
      downloadCount: 3,
    });

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockContent),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(42);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    // Test first page
    const request = new NextRequest(
      'http://localhost:3000/api/content/explore?page=1&limit=12'
    );
    const response = await GET(request);
    const data = await response.json();

    expect(data.data.pagination).toEqual({
      page: 1,
      limit: 12,
      total: 42,
      totalPages: 4,
      hasMore: true,
    });

    expect(mockQuery.skip).toHaveBeenCalledWith(0);
    expect(mockQuery.limit).toHaveBeenCalledWith(12);

    // Test second page
    const request2 = new NextRequest(
      'http://localhost:3000/api/content/explore?page=2&limit=12'
    );
    await GET(request2);

    expect(mockQuery.skip).toHaveBeenCalledWith(12);
  });

  /**
   * Test 7: Sort options work correctly
   */
  it('should sort content by different criteria', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([]),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(0);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    // Test newest sort (default)
    const requestNewest = new NextRequest(
      'http://localhost:3000/api/content/explore?sort=newest'
    );
    await GET(requestNewest);
    expect(mockQuery.sort).toHaveBeenCalledWith({ submittedAt: -1 });

    // Test most viewed sort
    const requestViewed = new NextRequest(
      'http://localhost:3000/api/content/explore?sort=mostViewed'
    );
    await GET(requestViewed);
    expect(mockQuery.sort).toHaveBeenCalledWith({ viewCount: -1 });

    // Test most liked sort
    const requestLiked = new NextRequest(
      'http://localhost:3000/api/content/explore?sort=mostLiked'
    );
    await GET(requestLiked);
    expect(mockQuery.sort).toHaveBeenCalledWith({ likeCount: -1 });

    // Test most downloaded sort
    const requestDownloaded = new NextRequest(
      'http://localhost:3000/api/content/explore?sort=mostDownloaded'
    );
    await GET(requestDownloaded);
    expect(mockQuery.sort).toHaveBeenCalledWith({ downloadCount: -1 });
  });

  /**
   * Test 8: Multiple filters applied together
   */
  it('should apply multiple filters together', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([]),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(0);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/content/explore?search=react&types=presentation&tags=typescript&dateFrom=2024-01-01T00:00:00.000Z&dateTo=2024-12-31T23:59:59.999Z'
    );
    await GET(request);

    expect(Content.find).toHaveBeenCalledWith(
      expect.objectContaining({
        $text: { $search: 'react' },
        type: { $in: ['presentation'] },
        tags: { $in: ['typescript'] },
        submittedAt: {
          $gte: expect.any(Date),
          $lte: expect.any(Date),
        },
      })
    );
  });

  /**
   * Test 9: Search with text score returns textScore in results
   * Tests that when search parameter is provided, textScore field is included
   */
  it('should return textScore field when search parameter is provided', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockContent = [
      {
        _id: 'content1',
        title: 'React Tutorial',
        description: 'Learn React basics',
        type: 'presentation',
        tags: ['react', 'javascript'],
        submittedAt: new Date('2024-01-15'),
        author: {
          _id: 'author1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
        },
        viewCount: 10,
        likeCount: 5,
        downloadCount: 3,
        score: 2.5,
      },
    ];

    const mockQuery = {
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockContent),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(1);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/content/explore?search=react'
    );
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.content[0]).toHaveProperty('score');
    expect(typeof data.data.content[0].score).toBe('number');
  });

  /**
   * Test 10: Search results are sorted by relevance score when search is active
   * Tests that text score is used for sorting when search parameter is present
   */
  it('should sort by textScore when search parameter is provided', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockQuery = {
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([]),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(0);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/content/explore?search=react&sort=newest'
    );
    await GET(request);

    // Verify that score is prioritized in sort options
    expect(mockQuery.sort).toHaveBeenCalledWith(
      expect.objectContaining({
        score: { $meta: 'textScore' },
      })
    );
  });

  /**
   * Test 11: Search without search parameter works as before (no score field)
   * Tests backward compatibility when no search parameter is provided
   */
  it('should not return score field when search parameter is not provided', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockContent = [
      {
        _id: 'content1',
        title: 'Test Content',
        type: 'presentation',
        tags: ['react', 'typescript'],
        submittedAt: new Date('2024-01-15'),
        author: {
          _id: 'author1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
        },
        viewCount: 10,
        likeCount: 5,
        downloadCount: 3,
      },
    ];

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockContent),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(1);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest('http://localhost:3000/api/content/explore');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.content[0]).not.toHaveProperty('score');
  });

  /**
   * Test 12: textScore values are positive numbers for matching results
   * Tests that textScore is a valid positive number
   */
  it('should return positive textScore values for matching results', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockContent = [
      {
        _id: 'content1',
        title: 'React Tutorial',
        description: 'Learn React',
        type: 'presentation',
        tags: ['react'],
        submittedAt: new Date('2024-01-15'),
        author: {
          _id: 'author1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
        },
        viewCount: 10,
        likeCount: 5,
        downloadCount: 3,
        score: 3.2,
      },
      {
        _id: 'content2',
        title: 'Advanced React',
        description: 'React patterns',
        type: 'presentation',
        tags: ['react'],
        submittedAt: new Date('2024-01-16'),
        author: {
          _id: 'author2',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com',
        },
        viewCount: 15,
        likeCount: 8,
        downloadCount: 5,
        score: 2.1,
      },
    ];

    const mockQuery = {
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockContent),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(2);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/content/explore?search=react'
    );
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.content).toHaveLength(2);
    data.data.content.forEach((item: any) => {
      expect(item.score).toBeGreaterThan(0);
      expect(typeof item.score).toBe('number');
    });
  });

  /**
   * Test 13: Combined filters (search + tags + type) work correctly
   * Tests that search with text score works alongside other filters
   */
  it('should apply search with textScore alongside other filters', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockContent = [
      {
        _id: 'content1',
        title: 'React TypeScript Guide',
        description: 'Learn React with TypeScript',
        type: 'presentation',
        tags: ['react', 'typescript'],
        submittedAt: new Date('2024-01-15'),
        author: {
          _id: 'author1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
        },
        viewCount: 10,
        likeCount: 5,
        downloadCount: 3,
        score: 2.8,
      },
    ];

    const mockQuery = {
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockContent),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(1);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/content/explore?search=react&tags=typescript&types=presentation'
    );
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.content[0]).toHaveProperty('score');

    // Verify all filters were applied
    expect(Content.find).toHaveBeenCalledWith(
      expect.objectContaining({
        $text: { $search: 'react' },
        tags: { $in: ['typescript'] },
        type: { $in: ['presentation'] },
      })
    );
  });
});
