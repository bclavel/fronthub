/**
 * Tests for Comment DELETE API endpoint
 * Tests DELETE /api/comments/[commentId]
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { DELETE } from '../route';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import Comment from '@/lib/models/Comment';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/Comment');

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;

describe('Comment DELETE Endpoint', () => {
  const validCommentId = '507f1f77bcf86cd799439011';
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

  it('should delete comment when user is the owner', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock database connection
    mockConnectDB.mockResolvedValue({} as any);

    // Mock comment owned by user
    const mockComment = {
      _id: validCommentId,
      author: 'user123',
      text: 'My comment',
      toString: () => 'user123',
    };

    (Comment.findById as jest.Mock).mockResolvedValue(mockComment);
    (Comment.deleteMany as jest.Mock).mockResolvedValue({ deletedCount: 2 });
    (Comment.findByIdAndDelete as jest.Mock).mockResolvedValue(mockComment);

    const request = new NextRequest(
      `http://localhost:3000/api/comments/${validCommentId}`,
      { method: 'DELETE' }
    );

    const response = await DELETE(request, {
      params: { commentId: validCommentId },
    });
    const data = await response.json();

    expect(mockGetServerSession).toHaveBeenCalled();
    expect(mockConnectDB).toHaveBeenCalled();
    expect(Comment.findById).toHaveBeenCalledWith(validCommentId);
    expect(Comment.deleteMany).toHaveBeenCalledWith({
      parentId: validCommentId,
    });
    expect(Comment.findByIdAndDelete).toHaveBeenCalledWith(validCommentId);
    expect(response.status).toBe(200);
    expect(data).toEqual({ success: true });
  });

  it('should cascade delete child comments (replies)', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock database connection
    mockConnectDB.mockResolvedValue({} as any);

    // Mock comment owned by user
    const mockComment = {
      _id: validCommentId,
      author: 'user123',
      text: 'Parent comment',
      toString: () => 'user123',
    };

    (Comment.findById as jest.Mock).mockResolvedValue(mockComment);
    (Comment.deleteMany as jest.Mock).mockResolvedValue({ deletedCount: 3 });
    (Comment.findByIdAndDelete as jest.Mock).mockResolvedValue(mockComment);

    const request = new NextRequest(
      `http://localhost:3000/api/comments/${validCommentId}`,
      { method: 'DELETE' }
    );

    await DELETE(request, { params: { commentId: validCommentId } });

    // Verify cascade delete was called for child comments
    expect(Comment.deleteMany).toHaveBeenCalledWith({
      parentId: validCommentId,
    });
  });

  it('should return 403 when user is not the comment owner', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock database connection
    mockConnectDB.mockResolvedValue({} as any);

    // Mock comment owned by different user
    const mockComment = {
      _id: validCommentId,
      author: 'otherUser456',
      text: 'Other user comment',
      toString: () => 'otherUser456',
    };

    (Comment.findById as jest.Mock).mockResolvedValue(mockComment);

    const request = new NextRequest(
      `http://localhost:3000/api/comments/${validCommentId}`,
      { method: 'DELETE' }
    );

    const response = await DELETE(request, {
      params: { commentId: validCommentId },
    });
    const data = await response.json();

    expect(response.status).toBe(403);
    expect(data).toEqual({
      success: false,
      error: 'You do not have permission to delete this comment',
    });
    expect(Comment.findByIdAndDelete).not.toHaveBeenCalled();
  });

  it('should return 404 when comment is not found', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock database connection
    mockConnectDB.mockResolvedValue({} as any);

    // Mock comment not found
    (Comment.findById as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest(
      `http://localhost:3000/api/comments/${validCommentId}`,
      { method: 'DELETE' }
    );

    const response = await DELETE(request, {
      params: { commentId: validCommentId },
    });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data).toEqual({
      success: false,
      error: 'Comment not found',
    });
    expect(Comment.findByIdAndDelete).not.toHaveBeenCalled();
  });

  it('should return 401 when user is not authenticated', async () => {
    // Mock no session
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest(
      `http://localhost:3000/api/comments/${validCommentId}`,
      { method: 'DELETE' }
    );

    const response = await DELETE(request, {
      params: { commentId: validCommentId },
    });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data).toEqual({
      success: false,
      error: 'Authentication required',
    });
    expect(Comment.findById).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid comment ID format', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const invalidCommentId = 'invalid-id';

    const request = new NextRequest(
      `http://localhost:3000/api/comments/${invalidCommentId}`,
      { method: 'DELETE' }
    );

    const response = await DELETE(request, {
      params: { commentId: invalidCommentId },
    });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data).toEqual({
      success: false,
      error: 'Invalid comment ID',
    });
    expect(Comment.findById).not.toHaveBeenCalled();
  });
});
