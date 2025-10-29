/**
 * Tests for GET /api/users/[userId] endpoint
 * Tests authentication, user profile retrieval, and error handling
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Content from '@/lib/models/Content';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/User');
jest.mock('@/lib/models/Content');

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;

describe('GET /api/users/[userId]', () => {
  const mockSession = {
    user: {
      id: 'user123',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
    },
  };

  const mockUser = {
    _id: 'user456',
    firstName: 'John',
    lastName: 'Doe',
    avatar: 'JD',
    createdAt: new Date('2024-01-01'),
    toObject: function() {
      return {
        _id: this._id,
        firstName: this.firstName,
        lastName: this.lastName,
        avatar: this.avatar,
        createdAt: this.createdAt,
      };
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectDB.mockResolvedValue(undefined as any);
  });

  /**
   * Test 1: Should return user profile with content count for authenticated user
   */
  it('should return user profile with 200 response', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);
    (User.findById as jest.Mock).mockResolvedValue(mockUser);
    (Content.countDocuments as jest.Mock).mockResolvedValue(5);

    const request = new NextRequest('http://localhost:3000/api/users/user456');
    const response = await GET(request, { params: { userId: 'user456' } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toEqual({
      _id: 'user456',
      firstName: 'John',
      lastName: 'Doe',
      avatar: 'JD',
      createdAt: mockUser.createdAt.toISOString(),
      contentCount: 5,
    });
    expect(User.findById).toHaveBeenCalledWith('user456');
    expect(Content.countDocuments).toHaveBeenCalledWith({ author: 'user456' });
  });

  /**
   * Test 2: Should return 401 when not authenticated
   */
  it('should return 401 if user is not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/users/user456');
    const response = await GET(request, { params: { userId: 'user456' } });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  /**
   * Test 3: Should return 404 when user not found
   */
  it('should return 404 when user not found', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);
    (User.findById as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/users/nonexistent');
    const response = await GET(request, { params: { userId: 'nonexistent' } });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe('User not found');
  });

  /**
   * Test 4: Should handle invalid user ID format
   */
  it('should handle database errors gracefully', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);
    (User.findById as jest.Mock).mockRejectedValue(new Error('Invalid ID format'));

    const request = new NextRequest('http://localhost:3000/api/users/invalid');
    const response = await GET(request, { params: { userId: 'invalid' } });
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Failed to fetch user profile');
  });
});
