/**
 * Tests for GET /api/content/[id]/related endpoint
 * Tests related content recommendation algorithm with three-tier ranking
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

describe('GET /api/content/[id]/related', () => {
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
      'http://localhost:3000/api/content/507f1f77bcf86cd799439011/related'
    );
    const response = await GET(request, {
      params: { id: '507f1f77bcf86cd799439011' },
    });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  /**
   * Test 2: Returns 400 for invalid content ID format
   */
  it('should return 400 for invalid content ID format', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const request = new NextRequest(
      'http://localhost:3000/api/content/invalid-id/related'
    );
    const response = await GET(request, { params: { id: 'invalid-id' } });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Invalid content ID');
  });

  /**
   * Test 3: Three-tier ranking algorithm with shared tags, same author, and engagement
   */
  it('should rank related content by shared tags, same author, then engagement', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const currentContentId = new mongoose.Types.ObjectId(
      '507f1f77bcf86cd799439011'
    );
    const authorId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439012');

    // Mock current content
    const mockCurrentContent = {
      _id: currentContentId,
      title: 'Current Content',
      tags: ['react', 'typescript', 'nextjs'],
      author: authorId,
      type: 'presentation',
    };

    // Mock aggregation pipeline results
    const mockRelatedContent = [
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'High Match - Same Author',
        type: 'presentation',
        tags: ['react', 'typescript', 'nextjs'],
        author: {
          _id: authorId,
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 100,
        likeCount: 10,
        submittedAt: new Date('2024-01-15'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'High Match - Different Author',
        type: 'presentation',
        tags: ['react', 'typescript'],
        author: {
          _id: new mongoose.Types.ObjectId(),
          firstName: 'Jane',
          lastName: 'Smith',
        },
        viewCount: 200,
        likeCount: 20,
        submittedAt: new Date('2024-01-20'),
      },
    ];

    // Mock findById to return chainable object with lean()
    const mockFindByIdQuery = {
      lean: jest.fn().mockResolvedValue(mockCurrentContent),
    };
    (Content.findById as jest.Mock).mockReturnValue(mockFindByIdQuery);
    (Content.aggregate as jest.Mock).mockResolvedValue(mockRelatedContent);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${currentContentId}/related`
    );
    const response = await GET(request, {
      params: { id: currentContentId.toString() },
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.related).toHaveLength(2);
    expect(data.data.count).toBe(2);

    // Verify aggregation pipeline was called
    expect(Content.aggregate).toHaveBeenCalled();
    const aggregationPipeline = (Content.aggregate as jest.Mock).mock
      .calls[0][0];

    // Verify pipeline stages
    expect(aggregationPipeline).toContainEqual(
      expect.objectContaining({
        $match: expect.objectContaining({
          _id: { $ne: currentContentId },
          tags: { $in: mockCurrentContent.tags },
        }),
      })
    );

    expect(aggregationPipeline).toContainEqual(
      expect.objectContaining({
        $addFields: expect.any(Object),
      })
    );

    expect(aggregationPipeline).toContainEqual(
      expect.objectContaining({
        $sort: expect.objectContaining({
          sharedTagCount: -1,
          isSameAuthor: -1,
          engagementScore: -1,
          _id: 1,
        }),
      })
    );

    expect(aggregationPipeline).toContainEqual({ $limit: 6 });
  });

  /**
   * Test 4: Fallback to same content type when no shared tags
   */
  it('should fallback to latest content of same type when no shared tags', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const currentContentId = new mongoose.Types.ObjectId(
      '507f1f77bcf86cd799439011'
    );

    const mockCurrentContent = {
      _id: currentContentId,
      title: 'Current Content',
      tags: ['unique-tag'],
      author: new mongoose.Types.ObjectId(),
      type: 'presentation',
    };

    const mockFallbackContent = [
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Fallback Content 1',
        type: 'presentation',
        tags: ['other-tag'],
        author: {
          _id: new mongoose.Types.ObjectId(),
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 50,
        likeCount: 5,
        submittedAt: new Date('2024-01-20'),
      },
    ];

    // Mock findById to return chainable object with lean()
    const mockFindByIdQuery = {
      lean: jest.fn().mockResolvedValue(mockCurrentContent),
    };
    (Content.findById as jest.Mock).mockReturnValue(mockFindByIdQuery);
    // First call returns empty (no shared tags), second call returns fallback
    (Content.aggregate as jest.Mock).mockResolvedValueOnce([]);

    const mockFindQuery = {
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockFallbackContent),
    };

    (Content.find as jest.Mock).mockReturnValue(mockFindQuery);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${currentContentId}/related`
    );
    const response = await GET(request, {
      params: { id: currentContentId.toString() },
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.related).toHaveLength(1);

    // Verify fallback query was called
    expect(Content.find).toHaveBeenCalledWith({
      _id: { $ne: currentContentId },
      type: mockCurrentContent.type,
    });
    expect(mockFindQuery.sort).toHaveBeenCalledWith({ submittedAt: -1 });
    expect(mockFindQuery.limit).toHaveBeenCalledWith(6);
  });

  /**
   * Test 5: Returns 404 when content does not exist
   */
  it('should return 404 when content does not exist', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const nonExistentId = new mongoose.Types.ObjectId(
      '507f1f77bcf86cd799439011'
    );

    // Mock findById to return chainable object with lean() returning null
    const mockFindByIdQuery = {
      lean: jest.fn().mockResolvedValue(null),
    };
    (Content.findById as jest.Mock).mockReturnValue(mockFindByIdQuery);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${nonExistentId}/related`
    );
    const response = await GET(request, {
      params: { id: nonExistentId.toString() },
    });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Content not found');
  });

  /**
   * Test 6: Excludes current content from results
   */
  it('should exclude current content from related results', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const currentContentId = new mongoose.Types.ObjectId(
      '507f1f77bcf86cd799439011'
    );

    const mockCurrentContent = {
      _id: currentContentId,
      title: 'Current Content',
      tags: ['react', 'typescript'],
      author: new mongoose.Types.ObjectId(),
      type: 'presentation',
    };

    const mockRelatedContent = [
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Other Content',
        type: 'presentation',
        tags: ['react'],
        author: {
          _id: new mongoose.Types.ObjectId(),
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 50,
        likeCount: 5,
        submittedAt: new Date('2024-01-15'),
      },
    ];

    // Mock findById to return chainable object with lean()
    const mockFindByIdQuery = {
      lean: jest.fn().mockResolvedValue(mockCurrentContent),
    };
    (Content.findById as jest.Mock).mockReturnValue(mockFindByIdQuery);
    (Content.aggregate as jest.Mock).mockResolvedValue(mockRelatedContent);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${currentContentId}/related`
    );
    await GET(request, { params: { id: currentContentId.toString() } });

    const aggregationPipeline = (Content.aggregate as jest.Mock).mock
      .calls[0][0];

    // Verify $match stage excludes current content
    expect(aggregationPipeline).toContainEqual(
      expect.objectContaining({
        $match: expect.objectContaining({
          _id: { $ne: currentContentId },
        }),
      })
    );
  });

  /**
   * Test 7: Limits results to 6 items
   */
  it('should limit results to 6 items', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const currentContentId = new mongoose.Types.ObjectId(
      '507f1f77bcf86cd799439011'
    );

    const mockCurrentContent = {
      _id: currentContentId,
      title: 'Current Content',
      tags: ['react'],
      author: new mongoose.Types.ObjectId(),
      type: 'presentation',
    };

    // Mock 10 related items, but should only return 6
    const mockRelatedContent = Array(6)
      .fill(null)
      .map((_, index) => ({
        _id: new mongoose.Types.ObjectId(),
        title: `Related Content ${index + 1}`,
        type: 'presentation',
        tags: ['react'],
        author: {
          _id: new mongoose.Types.ObjectId(),
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 50,
        likeCount: 5,
        submittedAt: new Date('2024-01-15'),
      }));

    // Mock findById to return chainable object with lean()
    const mockFindByIdQuery = {
      lean: jest.fn().mockResolvedValue(mockCurrentContent),
    };
    (Content.findById as jest.Mock).mockReturnValue(mockFindByIdQuery);
    (Content.aggregate as jest.Mock).mockResolvedValue(mockRelatedContent);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${currentContentId}/related`
    );
    await GET(request, { params: { id: currentContentId.toString() } });

    const aggregationPipeline = (Content.aggregate as jest.Mock).mock
      .calls[0][0];

    // Verify $limit stage is set to 6
    expect(aggregationPipeline).toContainEqual({ $limit: 6 });
  });

  /**
   * Test 8: Populates author details correctly
   */
  it('should populate author details with firstName and lastName', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const currentContentId = new mongoose.Types.ObjectId(
      '507f1f77bcf86cd799439011'
    );

    const mockCurrentContent = {
      _id: currentContentId,
      title: 'Current Content',
      tags: ['react'],
      author: new mongoose.Types.ObjectId(),
      type: 'presentation',
    };

    const mockRelatedContent = [
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Related Content',
        type: 'presentation',
        tags: ['react'],
        author: {
          _id: new mongoose.Types.ObjectId(),
          firstName: 'John',
          lastName: 'Doe',
        },
        viewCount: 50,
        likeCount: 5,
        submittedAt: new Date('2024-01-15'),
      },
    ];

    // Mock findById to return chainable object with lean()
    const mockFindByIdQuery = {
      lean: jest.fn().mockResolvedValue(mockCurrentContent),
    };
    (Content.findById as jest.Mock).mockReturnValue(mockFindByIdQuery);
    (Content.aggregate as jest.Mock).mockResolvedValue(mockRelatedContent);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${currentContentId}/related`
    );
    const response = await GET(request, {
      params: { id: currentContentId.toString() },
    });
    const data = await response.json();

    expect(data.data.related[0].author).toHaveProperty('firstName', 'John');
    expect(data.data.related[0].author).toHaveProperty('lastName', 'Doe');
  });
});
