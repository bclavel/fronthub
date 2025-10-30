/**
 * Tests for Comment CRUD API endpoints
 * Tests GET /api/content/[id]/comments and POST /api/content/[id]/comments
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { GET, POST } from '../route';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import Comment from '@/lib/models/Comment';
import Content from '@/lib/models/Content';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/Comment');
jest.mock('@/lib/models/Content');

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;

describe('Comment GET and POST Endpoints', () => {
  const validContentId = '507f1f77bcf86cd799439011';
  const validCommentId = '507f1f77bcf86cd799439012';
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

  describe('GET /api/content/[id]/comments', () => {
    it('should fetch all comments for content with author population', async () => {
      // Mock authentication
      mockGetServerSession.mockResolvedValue(mockSession as any);

      // Mock database connection
      mockConnectDB.mockResolvedValue({} as any);

      // Mock content exists
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: validContentId,
        title: 'Test Content',
      });

      // Mock comments with populated author
      const mockComments = [
        {
          _id: validCommentId,
          contentId: validContentId,
          author: {
            _id: 'author1',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            avatar: 'avatar.jpg',
          },
          text: 'Great content!',
          parentId: null,
          createdAt: new Date('2025-01-01'),
          updatedAt: new Date('2025-01-01'),
        },
      ];

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockComments),
      };

      (Comment.find as jest.Mock).mockReturnValue(mockQuery);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        { method: 'GET' }
      );

      const response = await GET(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(mockGetServerSession).toHaveBeenCalled();
      expect(mockConnectDB).toHaveBeenCalled();
      expect(Content.findById).toHaveBeenCalledWith(validContentId);
      expect(Comment.find).toHaveBeenCalledWith({ contentId: validContentId });
      expect(mockQuery.populate).toHaveBeenCalledWith(
        'author',
        'firstName lastName email avatar'
      );
      expect(mockQuery.sort).toHaveBeenCalledWith({ createdAt: -1 });
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toHaveLength(1);
      expect(data.data[0].text).toBe('Great content!');
    });

    it('should return empty array when no comments exist', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      mockConnectDB.mockResolvedValue({} as any);
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: validContentId,
      });

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([]),
      };

      (Comment.find as jest.Mock).mockReturnValue(mockQuery);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        { method: 'GET' }
      );

      const response = await GET(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toEqual([]);
    });

    it('should return 401 when user is not authenticated', async () => {
      mockGetServerSession.mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        { method: 'GET' }
      );

      const response = await GET(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Authentication required');
    });

    it('should return 400 for invalid content ID format', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);

      const invalidContentId = 'invalid-id';

      const request = new NextRequest(
        `http://localhost:3000/api/content/${invalidContentId}/comments`,
        { method: 'GET' }
      );

      const response = await GET(request, {
        params: { id: invalidContentId },
      });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Invalid content ID');
    });

    it('should return 404 when content not found', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      mockConnectDB.mockResolvedValue({} as any);
      (Content.findById as jest.Mock).mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        { method: 'GET' }
      );

      const response = await GET(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Content not found');
    });
  });

  describe('POST /api/content/[id]/comments', () => {
    it('should create a new comment with valid data', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      mockConnectDB.mockResolvedValue({} as any);

      // Mock content exists
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: validContentId,
      });

      // Mock comment creation
      const mockNewComment = {
        _id: validCommentId,
        contentId: validContentId,
        author: {
          _id: 'user123',
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          avatar: null,
        },
        text: 'This is a new comment',
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        save: jest.fn().mockResolvedValue(true),
        populate: jest.fn().mockResolvedValue({
          _id: validCommentId,
          contentId: validContentId,
          author: {
            _id: 'user123',
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            avatar: null,
          },
          text: 'This is a new comment',
          parentId: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };

      (Comment as any).mockImplementation(() => mockNewComment);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({ text: 'This is a new comment' }),
        }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(mockGetServerSession).toHaveBeenCalled();
      expect(mockConnectDB).toHaveBeenCalled();
      expect(Content.findById).toHaveBeenCalledWith(validContentId);
      expect(mockNewComment.save).toHaveBeenCalled();
      expect(mockNewComment.populate).toHaveBeenCalledWith(
        'author',
        'firstName lastName email avatar'
      );
      expect(response.status).toBe(201);
      expect(data.success).toBe(true);
      expect(data.data.text).toBe('This is a new comment');
    });

    it('should create a reply comment with valid parentId', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      mockConnectDB.mockResolvedValue({} as any);

      // Mock content exists
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: validContentId,
      });

      // Mock parent comment exists (no parentId - is a parent comment)
      (Comment.findById as jest.Mock).mockResolvedValue({
        _id: validCommentId,
        contentId: validContentId,
        parentId: null, // Parent comment has no parent
      });

      // Mock new comment creation
      const mockNewComment = {
        _id: 'newReplyId',
        contentId: validContentId,
        author: {
          _id: 'user123',
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          avatar: null,
        },
        text: 'This is a reply',
        parentId: validCommentId,
        createdAt: new Date(),
        updatedAt: new Date(),
        save: jest.fn().mockResolvedValue(true),
        populate: jest.fn().mockResolvedValue({
          _id: 'newReplyId',
          contentId: validContentId,
          author: {
            _id: 'user123',
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            avatar: null,
          },
          text: 'This is a reply',
          parentId: validCommentId,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };

      (Comment as any).mockImplementation(() => mockNewComment);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({
            text: 'This is a reply',
            parentId: validCommentId,
          }),
        }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(Comment.findById).toHaveBeenCalledWith(validCommentId);
      expect(response.status).toBe(201);
      expect(data.success).toBe(true);
      expect(data.data.parentId).toBe(validCommentId);
    });

    it('should return 400 when threading depth exceeds 2 levels', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      mockConnectDB.mockResolvedValue({} as any);

      // Mock content exists
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: validContentId,
      });

      // Mock parent comment that already has a parentId (is a reply)
      (Comment.findById as jest.Mock).mockResolvedValue({
        _id: validCommentId,
        contentId: validContentId,
        parentId: 'someParentId', // This is already a reply
      });

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({
            text: 'This would be too deep',
            parentId: validCommentId,
          }),
        }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toBe(
        'Maximum comment threading depth exceeded (2 levels)'
      );
    });

    it('should return 400 for validation errors (empty text)', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      mockConnectDB.mockResolvedValue({} as any);

      // Mock content exists
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: validContentId,
      });

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({ text: '' }),
        }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.errors).toBeDefined();
    });

    it('should return 400 for text exceeding 1000 characters', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      mockConnectDB.mockResolvedValue({} as any);

      // Mock content exists
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: validContentId,
      });

      const longText = 'a'.repeat(1001);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({ text: longText }),
        }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.errors).toBeDefined();
    });

    it('should return 401 when user is not authenticated', async () => {
      mockGetServerSession.mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({ text: 'Test comment' }),
        }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Authentication required');
    });

    it('should return 404 when parent comment not found', async () => {
      mockGetServerSession.mockResolvedValue(mockSession as any);
      mockConnectDB.mockResolvedValue({} as any);

      // Mock content exists
      (Content.findById as jest.Mock).mockResolvedValue({
        _id: validContentId,
      });

      // Mock parent comment not found
      (Comment.findById as jest.Mock).mockResolvedValue(null);

      const request = new NextRequest(
        `http://localhost:3000/api/content/${validContentId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({
            text: 'Reply to non-existent comment',
            parentId: validCommentId,
          }),
        }
      );

      const response = await POST(request, { params: { id: validContentId } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Parent comment not found');
    });
  });
});
