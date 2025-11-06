/**
 * Tests for GET /api/admin/analytics endpoint
 * Tests admin authentication, analytics data structure, and aggregation queries
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import User from '@/lib/models/User';
import mongoose from 'mongoose';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/Content');
jest.mock('@/lib/models/User');

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;

describe('GET /api/admin/analytics', () => {
  const mockAdminSession = {
    user: {
      id: 'admin123',
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
    },
  };

  const mockUserSession = {
    user: {
      id: 'user123',
      email: 'user@example.com',
      firstName: 'Regular',
      lastName: 'User',
      role: 'user',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectDB.mockResolvedValue(undefined as any);
  });

  /**
   * Test 1: Authentication requirement (401 when not authenticated)
   */
  it('should return 401 if user is not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/admin/analytics');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  /**
   * Test 2: Admin role requirement (403 for non-admin)
   */
  it('should return 403 if user is not admin', async () => {
    mockGetServerSession.mockResolvedValue(mockUserSession as any);

    const request = new NextRequest('http://localhost:3000/api/admin/analytics');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(403);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Insufficient permissions');
  });

  /**
   * Test 3: Returns complete analytics data structure for admin users
   */
  it('should return analytics data with correct structure for admin users', async () => {
    mockGetServerSession.mockResolvedValue(mockAdminSession as any);

    // Mock Content.countDocuments for total content
    (Content.countDocuments as jest.Mock).mockResolvedValue(150);

    // Mock User.countDocuments for active users
    (User.countDocuments as jest.Mock).mockResolvedValue(45);

    // Mock Content.aggregate for various aggregations
    (Content.aggregate as jest.Mock).mockImplementation((pipeline: any) => {
      const firstStage = pipeline[0];

      // Popular tags aggregation
      if (firstStage.$unwind === '$tags') {
        return Promise.resolve([
          { tag: 'javascript', count: 32 },
          { tag: 'react', count: 28 },
        ]);
      }

      // Monthly trends aggregation
      if (firstStage.$match?.submittedAt) {
        return Promise.resolve([
          { month: '2024-01', count: 12 },
          { month: '2024-02', count: 15 },
        ]);
      }

      return Promise.resolve([]);
    });

    // Mock Content.find for most downloaded queries
    const mockQuery = {
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([
        {
          _id: new mongoose.Types.ObjectId(),
          title: 'Popular Content',
          downloadCount: 100,
          author: {
            _id: new mongoose.Types.ObjectId(),
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
          },
        },
      ]),
    };
    (Content.find as jest.Mock).mockReturnValue(mockQuery);

    const request = new NextRequest('http://localhost:3000/api/admin/analytics');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toHaveProperty('overview');
    expect(data.data).toHaveProperty('popularTags');
    expect(data.data).toHaveProperty('monthlyTrends');
    expect(data.data).toHaveProperty('mostDownloaded');

    // Verify overview metrics
    expect(data.data.overview.totalContent).toBe(150);
    expect(data.data.overview.activeUsers).toBe(45);

    // Verify data structures
    expect(Array.isArray(data.data.popularTags)).toBe(true);
    expect(Array.isArray(data.data.monthlyTrends)).toBe(true);
    expect(data.data.mostDownloaded).toHaveProperty('last30Days');
    expect(data.data.mostDownloaded).toHaveProperty('last90Days');
    expect(data.data.mostDownloaded).toHaveProperty('allTime');
  });

  /**
   * Test 4: Handles aggregation query errors gracefully
   */
  it('should handle database errors gracefully', async () => {
    mockGetServerSession.mockResolvedValue(mockAdminSession as any);
    (Content.countDocuments as jest.Mock).mockRejectedValue(
      new Error('Database connection failed')
    );

    const request = new NextRequest('http://localhost:3000/api/admin/analytics');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toBeDefined();
  });
});
