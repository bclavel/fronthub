/**
 * Tests for Like/Unlike API endpoints
 * Tests POST /api/content/[id]/like (add like) and DELETE /api/content/[id]/like (remove like)
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { POST, DELETE } from '../route';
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

describe('Like/Unlike API Endpoints', () => {
  const validContentId = '507f1f77bcf86cd799439011';
  const mockSession = {
    user: {
      id: 'user123',
      email: 'test@example.com',
      name: 'Test User',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/content/[id]/like', () => {
    it('should add like for authenticated user and increment like count', async () => {
      // Mock authentication
      mockGetServerSession.mockResolvedValue(mockSession as any);

      // Mock database connection
      mockConnectDB.mockResolvedValue({} as any);

      // Mock Content.findByIdAndUpdate
      const updatedContent = {
        _id: validContentId,
        likeCount: 6,
        likedBy: ['user123'],
      };
      (Content.findByIdAndUpdate as jest.Mock).mockResolvedValue(updatedContent);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/like`,
        { method: 'POST' }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(mockGetServerSession).toHaveBeenCalled();
      expect(mockConnectDB).toHaveBeenCalled();
      expect(Content.findByIdAndUpdate).toHaveBeenCalledWith(
        validContentId,
        {
          $addToSet: { likedBy: 'user123' },
          $inc: { likeCount: 1 },
        },
        { new: true }
      );
      expect(response.status).toBe(200);
      expect(data).toEqual({
        success: true,
        likeCount: 6,
        isLiked: true,
      });
    });

    it('should return 401 when user is not authenticated', async () => {
      // Mock no session
      mockGetServerSession.mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/like`,
        { method: 'POST' }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data).toEqual({
        success: false,
        error: 'Authentication required',
      });
      expect(Content.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('should return 404 when content is not found', async () => {
      // Mock authentication
      mockGetServerSession.mockResolvedValue(mockSession as any);

      // Mock database connection
      mockConnectDB.mockResolvedValue({} as any);

      // Mock Content.findByIdAndUpdate returning null
      (Content.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/like`,
        { method: 'POST' }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toEqual({
        success: false,
        error: 'Content not found',
      });
    });

    it('should return 400 for invalid content ID format', async () => {
      // Mock authentication
      mockGetServerSession.mockResolvedValue(mockSession as any);

      const invalidContentId = 'invalid-id';

      const request = new NextRequest(
        `http://localhost:3000/api/content/${invalidContentId}/like`,
        { method: 'POST' }
      );

      const response = await POST(request, { params: { id: invalidContentId } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({
        success: false,
        error: 'Invalid content ID',
      });
      expect(Content.findByIdAndUpdate).not.toHaveBeenCalled();
    });
  });

  describe('DELETE /api/content/[id]/like', () => {
    it('should remove like for authenticated user and decrement like count', async () => {
      // Mock authentication
      mockGetServerSession.mockResolvedValue(mockSession as any);

      // Mock database connection
      mockConnectDB.mockResolvedValue({} as any);

      // Mock Content.findByIdAndUpdate
      const updatedContent = {
        _id: validContentId,
        likeCount: 5,
        likedBy: [],
      };
      (Content.findByIdAndUpdate as jest.Mock).mockResolvedValue(updatedContent);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/like`,
        { method: 'DELETE' }
      );

      const response = await DELETE(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(mockGetServerSession).toHaveBeenCalled();
      expect(mockConnectDB).toHaveBeenCalled();
      expect(Content.findByIdAndUpdate).toHaveBeenCalledWith(
        validContentId,
        {
          $pull: { likedBy: 'user123' },
          $inc: { likeCount: -1 },
        },
        { new: true }
      );
      expect(response.status).toBe(200);
      expect(data).toEqual({
        success: true,
        likeCount: 5,
        isLiked: false,
      });
    });

    it('should return 401 when user is not authenticated', async () => {
      // Mock no session
      mockGetServerSession.mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/like`,
        { method: 'DELETE' }
      );

      const response = await DELETE(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data).toEqual({
        success: false,
        error: 'Authentication required',
      });
      expect(Content.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('should return 404 when content is not found', async () => {
      // Mock authentication
      mockGetServerSession.mockResolvedValue(mockSession as any);

      // Mock database connection
      mockConnectDB.mockResolvedValue({} as any);

      // Mock Content.findByIdAndUpdate returning null
      (Content.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/like`,
        { method: 'DELETE' }
      );

      const response = await DELETE(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toEqual({
        success: false,
        error: 'Content not found',
      });
    });
  });
});
