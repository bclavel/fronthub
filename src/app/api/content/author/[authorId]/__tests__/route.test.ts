/**
 * Tests for GET /api/content/author/[authorId] endpoint
 * Tests author content retrieval with context-aware sorting
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import mongoose from 'mongoose';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/Content');

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;

describe('GET /api/content/author/[authorId]', () => {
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
   * Test 1: Returns 401 when user is not authenticated
   */
  it('should return 401 if user is not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest(
      'http://localhost:3000/api/content/author/507f1f77bcf86cd799439011'
    );
    const response = await GET(request, {
      params: { authorId: '507f1f77bcf86cd799439011' },
    });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  /**
   * Test 2: Returns 400 for invalid author ID format
   */
  it('should return 400 for invalid author ID format', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const request = new NextRequest(
      'http://localhost:3000/api/content/author/invalid-id'
    );
    const response = await GET(request, { params: { authorId: 'invalid-id' } });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Invalid author ID');
  });

  /**
   * Test 3: Returns 400 for invalid currentContentId query param
   */
  it('should return 400 for invalid currentContentId query param', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const authorId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');

    const request = new NextRequest(
      `http://localhost:3000/api/content/author/${authorId}?currentContentId=invalid-id`
    );
    const response = await GET(request, {
      params: { authorId: authorId.toString() },
    });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Invalid currentContentId');
  });

  /**
   * Test 4: Context-aware sorting with currentContentId (shared tags + recency)
   */
  it('should sort by shared tags then recency when currentContentId provided', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const authorId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');
    const currentContentId = new mongoose.Types.ObjectId(
      '507f1f77bcf86cd799439012'
    );

    const mockCurrentContent = {
      _id: currentContentId,
      tags: ['react', 'typescript'],
      author: authorId,
    };

    const mockAuthorContent = [
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Content with 2 shared tags',
        type: 'presentation',
        tags: ['react', 'typescript', 'nextjs'],
        author: {
          _id: authorId,
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 50,
        likeCount: 5,
        submittedAt: new Date('2024-01-15'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Content with 1 shared tag',
        type: 'pdf',
        tags: ['react', 'vue'],
        author: {
          _id: authorId,
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 30,
        likeCount: 3,
        submittedAt: new Date('2024-01-20'),
      },
    ];

    // Mock findById to return chainable object with lean()
    const mockFindByIdQuery = {
      lean: jest.fn().mockResolvedValue(mockCurrentContent),
    };
    (Content.findById as jest.Mock).mockReturnValue(mockFindByIdQuery);
    (Content.aggregate as jest.Mock).mockResolvedValue(mockAuthorContent);

    const request = new NextRequest(
      `http://localhost:3000/api/content/author/${authorId}?currentContentId=${currentContentId}`
    );
    const response = await GET(request, {
      params: { authorId: authorId.toString() },
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.content).toHaveLength(2);
    expect(data.data.count).toBe(2);

    // Verify aggregation pipeline was called with context-aware sorting
    expect(Content.aggregate).toHaveBeenCalled();
    const aggregationPipeline = (Content.aggregate as jest.Mock).mock
      .calls[0][0];

    // Verify $match stage filters by author
    expect(aggregationPipeline).toContainEqual(
      expect.objectContaining({
        $match: {
          author: authorId,
        },
      })
    );

    // Verify $addFields calculates sharedTagCount
    expect(aggregationPipeline).toContainEqual(
      expect.objectContaining({
        $addFields: expect.objectContaining({
          sharedTagCount: expect.any(Object),
        }),
      })
    );

    // Verify $sort uses sharedTagCount and submittedAt
    expect(aggregationPipeline).toContainEqual(
      expect.objectContaining({
        $sort: expect.objectContaining({
          sharedTagCount: -1,
          submittedAt: -1,
        }),
      })
    );
  });

  /**
   * Test 5: Simple recency sorting without currentContentId
   */
  it('should sort by recency only when currentContentId not provided', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const authorId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');

    const mockAuthorContent = [
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Recent Content',
        type: 'presentation',
        tags: ['react'],
        author: {
          _id: authorId,
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 50,
        likeCount: 5,
        submittedAt: new Date('2024-01-20'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Older Content',
        type: 'pdf',
        tags: ['vue'],
        author: {
          _id: authorId,
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 30,
        likeCount: 3,
        submittedAt: new Date('2024-01-15'),
      },
    ];

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockAuthorContent),
    };

    (Content.find as jest.Mock).mockReturnValue(mockQuery);

    const request = new NextRequest(
      `http://localhost:3000/api/content/author/${authorId}`
    );
    const response = await GET(request, {
      params: { authorId: authorId.toString() },
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.content).toHaveLength(2);

    // Verify simple query with recency sort
    expect(Content.find).toHaveBeenCalledWith({ author: authorId });
    expect(mockQuery.sort).toHaveBeenCalledWith({ submittedAt: -1, _id: 1 });
    expect(mockQuery.limit).toHaveBeenCalledWith(6);
  });

  /**
   * Test 6: Returns 404 when currentContentId does not exist
   */
  it('should return 404 when currentContentId does not exist', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const authorId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');
    const nonExistentContentId = new mongoose.Types.ObjectId(
      '507f1f77bcf86cd799439012'
    );

    // Mock findById to return chainable object with lean() returning null
    const mockFindByIdQuery = {
      lean: jest.fn().mockResolvedValue(null),
    };
    (Content.findById as jest.Mock).mockReturnValue(mockFindByIdQuery);

    const request = new NextRequest(
      `http://localhost:3000/api/content/author/${authorId}?currentContentId=${nonExistentContentId}`
    );
    const response = await GET(request, {
      params: { authorId: authorId.toString() },
    });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Current content not found');
  });

  /**
   * Test 7: Limits results to 6 items
   */
  it('should limit results to 6 items', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const authorId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');

    const mockAuthorContent = Array(10)
      .fill(null)
      .map((_, index) => ({
        _id: new mongoose.Types.ObjectId(),
        title: `Content ${index + 1}`,
        type: 'presentation',
        tags: ['react'],
        author: {
          _id: authorId,
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 50,
        likeCount: 5,
        submittedAt: new Date('2024-01-15'),
      }));

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockAuthorContent.slice(0, 6)),
    };

    (Content.find as jest.Mock).mockReturnValue(mockQuery);

    const request = new NextRequest(
      `http://localhost:3000/api/content/author/${authorId}`
    );
    const response = await GET(request, {
      params: { authorId: authorId.toString() },
    });
    const data = await response.json();

    expect(data.data.content).toHaveLength(6);
    expect(mockQuery.limit).toHaveBeenCalledWith(6);
  });

  /**
   * Test 8: Includes all author's content (no exclusions)
   */
  it('should include all authors content without exclusions', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const authorId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');
    const currentContentId = new mongoose.Types.ObjectId(
      '507f1f77bcf86cd799439012'
    );

    const mockCurrentContent = {
      _id: currentContentId,
      tags: ['react'],
      author: authorId,
    };

    const mockAuthorContent = [
      {
        _id: currentContentId, // Current content should be included
        title: 'Current Content',
        type: 'presentation',
        tags: ['react'],
        author: {
          _id: authorId,
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 50,
        likeCount: 5,
        submittedAt: new Date('2024-01-20'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Other Content',
        type: 'pdf',
        tags: ['vue'],
        author: {
          _id: authorId,
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 30,
        likeCount: 3,
        submittedAt: new Date('2024-01-15'),
      },
    ];

    // Mock findById to return chainable object with lean()
    const mockFindByIdQuery = {
      lean: jest.fn().mockResolvedValue(mockCurrentContent),
    };
    (Content.findById as jest.Mock).mockReturnValue(mockFindByIdQuery);
    (Content.aggregate as jest.Mock).mockResolvedValue(mockAuthorContent);

    const request = new NextRequest(
      `http://localhost:3000/api/content/author/${authorId}?currentContentId=${currentContentId}`
    );
    const response = await GET(request, {
      params: { authorId: authorId.toString() },
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.content).toHaveLength(2);

    // Verify no exclusion in $match stage
    const aggregationPipeline = (Content.aggregate as jest.Mock).mock
      .calls[0][0];
    const matchStage = aggregationPipeline.find((stage: any) => stage.$match);

    expect(matchStage.$match).toEqual({ author: authorId });
    expect(matchStage.$match).not.toHaveProperty('_id');
  });
});
