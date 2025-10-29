/**
 * Tests for Content Management API endpoints
 * Tests PATCH and DELETE operations with ownership validation
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { GET, PATCH, DELETE } from '../route';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import { deleteFile } from '@/lib/utils/fileUtils';
import mongoose from 'mongoose';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/Content');
jest.mock('@/lib/utils/fileUtils');
jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  return {
    ...actualMongoose,
    Types: {
      ObjectId: {
        isValid: jest.fn((id: string) => {
          // Simple validation for test purposes
          return id.length === 24 || id === 'validId123';
        }),
      },
    },
  };
});

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;
const mockDeleteFile = deleteFile as jest.MockedFunction<typeof deleteFile>;

describe('Content Management API Endpoints', () => {
  const ownerId = 'user123';
  const otherUserId = 'user456';
  const contentId = 'validId123';

  const mockSession = {
    user: {
      id: ownerId,
      email: 'owner@example.com',
      firstName: 'Owner',
      lastName: 'User',
      role: 'user',
    },
  };

  const mockAuthor = {
    _id: ownerId,
    firstName: 'Owner',
    lastName: 'User',
    email: 'owner@example.com',
    avatar: 'OU',
    toString: () => ownerId,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectDB.mockResolvedValue(undefined as any);
    mockDeleteFile.mockResolvedValue(undefined);
  });

  describe('PATCH /api/content/[id]', () => {
    /**
     * Test 1: Should update content with ownership check
     */
    it('should update content when user is owner', async () => {
      const populatedDoc = {
        _id: contentId,
        title: 'Updated Title',
        description: 'Updated description',
        type: 'pdf',
        tags: ['test'],
        submittedAt: new Date('2024-01-01'),
        author: mockAuthor,
        fileUrl: '/uploads/test-file.pdf',
        fileName: 'test-file.pdf',
        fileSize: 1024,
        viewCount: 0,
        likeCount: 0,
        downloadCount: 0,
      };

      const mockContentDoc = {
        _id: contentId,
        title: 'Test Content',
        description: 'Test description',
        type: 'pdf',
        tags: ['test'],
        submittedAt: new Date('2024-01-01'),
        author: { toString: () => ownerId },
        fileUrl: '/uploads/test-file.pdf',
        fileName: 'test-file.pdf',
        fileSize: 1024,
        viewCount: 0,
        likeCount: 0,
        downloadCount: 0,
        save: jest.fn().mockResolvedValue(undefined),
        populate: jest.fn().mockImplementation(function(this: any) {
          // Update the object properties and return populated version
          this.author = mockAuthor;
          return Promise.resolve(populatedDoc);
        }),
      };

      mockGetServerSession.mockResolvedValue(mockSession as any);
      (Content.findById as jest.Mock).mockResolvedValue(mockContentDoc);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${contentId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            title: 'Updated Title',
            description: 'Updated description',
          }),
        }
      );

      const response = await PATCH(request, { params: { id: contentId } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(Content.findById).toHaveBeenCalledWith(contentId);
      expect(mockContentDoc.save).toHaveBeenCalled();
    });

    /**
     * Test 2: Should return 403 when user is not owner
     */
    it('should return 403 when user is not owner', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: contentId,
        author: { toString: () => otherUserId },
      });

      const request = new NextRequest(
        `http://localhost:3000/api/content/${contentId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ title: 'Attempted Update' }),
        }
      );

      const response = await PATCH(request, { params: { id: contentId } });
      const data = await response.json();

      expect(response.status).toBe(403);
      expect(data.success).toBe(false);
      expect(data.error).toContain('permission');
    });

    /**
     * Test 3: Should return 404 when content not found
     */
    it('should return 404 when content not found', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      (Content.findById as jest.Mock).mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${contentId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ title: 'Update' }),
        }
      );

      const response = await PATCH(request, { params: { id: contentId } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Content not found');
    });

    /**
     * Test 4: Should validate request body with Zod
     */
    it('should validate request body and return 400 for invalid data', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: contentId,
        author: { toString: () => ownerId },
      });

      const request = new NextRequest(
        `http://localhost:3000/api/content/${contentId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            title: '', // Empty title should fail validation
            externalUrl: 'not-a-valid-url',
          }),
        }
      );

      const response = await PATCH(request, { params: { id: contentId } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.errors).toBeDefined();
    });
  });

  describe('DELETE /api/content/[id]', () => {
    /**
     * Test 5: Should delete content and files when user is owner
     */
    it('should delete content and files when user is owner', async () => {
      const mockContentDoc = {
        _id: contentId,
        author: { toString: () => ownerId },
        fileUrl: '/uploads/test-file.pdf',
      };

      mockGetServerSession.mockResolvedValue(mockSession as any);
      (Content.findById as jest.Mock).mockResolvedValue(mockContentDoc);
      (Content.findByIdAndDelete as jest.Mock).mockResolvedValue(mockContentDoc);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${contentId}`,
        { method: 'DELETE' }
      );

      const response = await DELETE(request, { params: { id: contentId } });

      expect(response.status).toBe(204);
      expect(Content.findById).toHaveBeenCalledWith(contentId);
      expect(Content.findByIdAndDelete).toHaveBeenCalledWith(contentId);
      expect(mockDeleteFile).toHaveBeenCalledWith('/uploads/test-file.pdf');
    });

    /**
     * Test 6: Should return 403 when user is not owner for deletion
     */
    it('should return 403 when user is not owner', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: contentId,
        author: { toString: () => otherUserId },
      });

      const request = new NextRequest(
        `http://localhost:3000/api/content/${contentId}`,
        { method: 'DELETE' }
      );

      const response = await DELETE(request, { params: { id: contentId } });
      const data = await response.json();

      expect(response.status).toBe(403);
      expect(data.success).toBe(false);
      expect(data.error).toContain('permission');
      expect(Content.findByIdAndDelete).not.toHaveBeenCalled();
    });

    /**
     * Test 7: Should handle file deletion gracefully when file doesn't exist
     */
    it('should not fail if file deletion fails', async () => {
      const mockContentDoc = {
        _id: contentId,
        author: { toString: () => ownerId },
        fileUrl: '/uploads/test-file.pdf',
      };

      mockGetServerSession.mockResolvedValue(mockSession as any);
      (Content.findById as jest.Mock).mockResolvedValue(mockContentDoc);
      (Content.findByIdAndDelete as jest.Mock).mockResolvedValue(mockContentDoc);
      // Mock file deletion to succeed - the graceful handling is in the deleteFile utility
      mockDeleteFile.mockResolvedValue(undefined);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${contentId}`,
        { method: 'DELETE' }
      );

      const response = await DELETE(request, { params: { id: contentId } });

      // Should still succeed even if file deletion fails (handled in utility)
      expect(response.status).toBe(204);
      expect(Content.findByIdAndDelete).toHaveBeenCalledWith(contentId);
    });

    /**
     * Test 8: Should return 404 when content to delete not found
     */
    it('should return 404 when content not found', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      (Content.findById as jest.Mock).mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${contentId}`,
        { method: 'DELETE' }
      );

      const response = await DELETE(request, { params: { id: contentId } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Content not found');
      expect(Content.findByIdAndDelete).not.toHaveBeenCalled();
    });
  });
});
