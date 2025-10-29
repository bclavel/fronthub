/**
 * Tests for GET /api/users/[userId]/content endpoint
 * Tests authentication, pagination, and content retrieval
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

describe('GET /api/users/[userId]/content', () => {
  const mockSession = {
    user: {
      id: 'user123',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
    },
  };

  const mockContent = [
    {
      _id: 'content1',
      title: 'Test Content 1',
      description: 'Description 1',
      type: 'presentation',
      tags: ['react', 'typescript'],
      submittedAt: new Date('2024-01-15'),
      createdAt: new Date('2024-01-15'),
      author: {
        _id: 'user456',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        avatar: 'JD',
      },
      viewCount: 10,
    },
    {
      _id: 'content2',
      title: 'Test Content 2',
      description: 'Description 2',
      type: 'pdf',
      tags: ['javascript'],
      submittedAt: new Date('2024-01-10'),
      createdAt: new Date('2024-01-10'),
      author: {
        _id: 'user456',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        avatar: 'JD',
      },
      viewCount: 5,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectDB.mockResolvedValue(undefined as any);
  });

  /**
   * Test 1: Should return user content with pagination
   */
  it('should return user content with pagination', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockQuery = {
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
      'http://localhost:3000/api/users/user456/content'
    );
    const response = await GET(request, { params: { userId: 'user456' } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.content).toHaveLength(2);
    expect(data.data.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
      hasMore: false,
    });
    expect(Content.find).toHaveBeenCalledWith({ author: 'user456' });
    expect(mockQuery.sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  /**
   * Test 2: Should require authentication
   */
  it('should return 401 when not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest(
      'http://localhost:3000/api/users/user456/content'
    );
    const response = await GET(request, { params: { userId: 'user456' } });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  /**
   * Test 3: Should validate pagination parameters
   */
  it('should validate pagination parameters', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Test invalid page (less than 1)
    const requestInvalidPage = new NextRequest(
      'http://localhost:3000/api/users/user456/content?page=0'
    );
    const responseInvalidPage = await GET(requestInvalidPage, {
      params: { userId: 'user456' },
    });
    const dataInvalidPage = await responseInvalidPage.json();

    expect(responseInvalidPage.status).toBe(400);
    expect(dataInvalidPage.success).toBe(false);
    expect(dataInvalidPage.errors).toBeDefined();

    // Test invalid limit (greater than 50)
    const requestInvalidLimit = new NextRequest(
      'http://localhost:3000/api/users/user456/content?limit=100'
    );
    const responseInvalidLimit = await GET(requestInvalidLimit, {
      params: { userId: 'user456' },
    });
    const dataInvalidLimit = await responseInvalidLimit.json();

    expect(responseInvalidLimit.status).toBe(400);
    expect(dataInvalidLimit.success).toBe(false);
    expect(dataInvalidLimit.errors).toBeDefined();
  });

  /**
   * Test 4: Should handle custom pagination parameters
   */
  it('should handle custom pagination parameters', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([]),
    };

    const mockCountDocuments = jest.fn().mockResolvedValue(50);

    (Content.find as jest.Mock).mockReturnValue(mockQuery);
    (Content.countDocuments as jest.Mock).mockReturnValue({
      exec: mockCountDocuments,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/users/user456/content?page=2&limit=20'
    );
    const response = await GET(request, { params: { userId: 'user456' } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.pagination).toEqual({
      page: 2,
      limit: 20,
      total: 50,
      totalPages: 3,
      hasMore: true,
    });
    expect(mockQuery.skip).toHaveBeenCalledWith(20); // (page - 1) * limit
    expect(mockQuery.limit).toHaveBeenCalledWith(20);
  });
});
