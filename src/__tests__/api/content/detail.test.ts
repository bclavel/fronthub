/**
 * Tests for GET /api/content/[id] endpoint
 * Covers critical API behaviors for content detail fetching
 *
 * @jest-environment node
 */

import { GET } from '@/app/api/content/[id]/route';
import { NextRequest } from 'next/server';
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

describe('GET /api/content/[id]', () => {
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
    mockConnectDB.mockResolvedValue(undefined);
  });

  it('should require authentication', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest(
      'http://localhost/api/content/507f1f77bcf86cd799439011',
      {
        method: 'GET',
      }
    );

    const response = await GET(request, {
      params: { id: '507f1f77bcf86cd799439011' },
    });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  it('should successfully fetch content by ID with populated author', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const mockContent = {
      _id: '507f1f77bcf86cd799439011',
      title: 'Test Content',
      description: 'Test description',
      type: 'pdf',
      tags: ['tag1', 'tag2'],
      submittedAt: new Date('2024-10-25'),
      author: {
        _id: 'author123',
        firstName: 'Author',
        lastName: 'Name',
        email: 'author@example.com',
      },
      fileName: 'test.pdf',
      fileUrl: '/uploads/test.pdf',
      externalUrl: undefined,
    };

    const mockPopulate = jest.fn().mockResolvedValue(mockContent);
    const mockFindById = jest.fn().mockReturnValue({
      populate: mockPopulate,
    });

    (Content.findById as jest.Mock) = mockFindById;

    const request = new NextRequest(
      'http://localhost/api/content/507f1f77bcf86cd799439011',
      {
        method: 'GET',
      }
    );

    const response = await GET(request, {
      params: { id: '507f1f77bcf86cd799439011' },
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toHaveProperty('id');
    expect(data.data).toHaveProperty('title', 'Test Content');
    expect(data.data).toHaveProperty('author');
    expect(data.data.author).toHaveProperty('firstName', 'Author');
    expect(mockFindById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    expect(mockPopulate).toHaveBeenCalledWith(
      'author',
      'firstName lastName email'
    );
  });

  it('should return 404 when content not found', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const mockPopulate = jest.fn().mockResolvedValue(null);
    const mockFindById = jest.fn().mockReturnValue({
      populate: mockPopulate,
    });

    (Content.findById as jest.Mock) = mockFindById;

    const request = new NextRequest(
      'http://localhost/api/content/507f1f77bcf86cd799439011',
      {
        method: 'GET',
      }
    );

    const response = await GET(request, {
      params: { id: '507f1f77bcf86cd799439011' },
    });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Content not found');
  });

  it('should return 400 for invalid content ID format', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const request = new NextRequest(
      'http://localhost/api/content/invalid-id',
      {
        method: 'GET',
      }
    );

    const response = await GET(request, {
      params: { id: 'invalid-id' },
    });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Invalid content ID');
  });
});
