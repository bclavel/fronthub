/**
 * Tests for PATCH /api/content/[id]/view endpoint
 * Tests unique view tracking and duplicate view prevention
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { PATCH } from '../route';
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

describe('PATCH /api/content/[id]/view', () => {
  const contentId = new mongoose.Types.ObjectId().toString();
  const userId = new mongoose.Types.ObjectId();

  const mockSession = {
    user: {
      id: userId.toString(),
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
   * Test 1: Authentication requirement (401 when not authenticated)
   */
  it('should return 401 if user is not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${contentId}/view`,
      { method: 'PATCH' }
    );
    const response = await PATCH(request, { params: { id: contentId } });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  /**
   * Test 2: Invalid content ID format
   */
  it('should return 400 for invalid content ID format', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const request = new NextRequest(
      'http://localhost:3000/api/content/invalid-id/view',
      { method: 'PATCH' }
    );
    const response = await PATCH(request, { params: { id: 'invalid-id' } });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Invalid content ID format');
  });

  /**
   * Test 3: Content not found
   */
  it('should return 404 if content does not exist', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    (Content.findById as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(null),
    });

    const request = new NextRequest(
      `http://localhost:3000/api/content/${contentId}/view`,
      { method: 'PATCH' }
    );
    const response = await PATCH(request, { params: { id: contentId } });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Content not found');
  });

  /**
   * Test 4: Track new unique view and return isNewView true
   */
  it('should track new unique view and increment count', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock content without user in viewedBy
    const mockContent = {
      _id: new mongoose.Types.ObjectId(contentId),
      viewedBy: [],
      viewCount: 10,
    };

    (Content.findById as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockContent),
    });

    // Mock update result
    const mockUpdatedContent = {
      _id: mockContent._id,
      viewedBy: [userId],
      viewCount: 11,
    };

    (Content.findByIdAndUpdate as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockUpdatedContent),
    });

    const request = new NextRequest(
      `http://localhost:3000/api/content/${contentId}/view`,
      { method: 'PATCH' }
    );
    const response = await PATCH(request, { params: { id: contentId } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.isNewView).toBe(true);
    expect(data.viewCount).toBe(11);

    // Verify atomic update was called with correct parameters
    expect(Content.findByIdAndUpdate).toHaveBeenCalledWith(
      contentId,
      {
        $addToSet: { viewedBy: userId },
        $inc: { viewCount: 1 },
      },
      { new: true }
    );
  });

  /**
   * Test 5: Prevent duplicate view count for same user
   */
  it('should not increment count for duplicate view from same user', async () => {
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock content with user already in viewedBy
    const mockContent = {
      _id: new mongoose.Types.ObjectId(contentId),
      viewedBy: [userId],
      viewCount: 10,
    };

    (Content.findById as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockContent),
    });

    const request = new NextRequest(
      `http://localhost:3000/api/content/${contentId}/view`,
      { method: 'PATCH' }
    );
    const response = await PATCH(request, { params: { id: contentId } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.isNewView).toBe(false);
    expect(data.viewCount).toBe(10);

    // Verify update was NOT called for duplicate view
    expect(Content.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
