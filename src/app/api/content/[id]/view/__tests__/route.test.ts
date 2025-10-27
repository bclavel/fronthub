/**
 * Tests for PATCH /api/content/[id]/view endpoint
 * View tracking functionality tests
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { PATCH } from '../route';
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
  const validContentId = '507f1f77bcf86cd799439011';
  const mockSession = {
    user: {
      id: '507f1f77bcf86cd799439012',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('increments view count for authenticated user with valid content ID', async () => {
    // Arrange
    const mockContent = {
      _id: validContentId,
      viewCount: 5,
    };

    mockGetServerSession.mockResolvedValue(mockSession as any);
    mockConnectDB.mockResolvedValue({} as any);
    (Content.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockContent);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${validContentId}/view`,
      { method: 'PATCH' }
    );

    // Act
    const response = await PATCH(request, { params: { id: validContentId } });
    const data = await response.json();

    // Assert
    expect(response.status).toBe(200);
    expect(data).toEqual({
      success: true,
      viewCount: 5,
    });
    expect(Content.findByIdAndUpdate).toHaveBeenCalledWith(
      validContentId,
      { $inc: { viewCount: 1 } },
      { new: true }
    );
  });

  it('returns 401 when user is not authenticated', async () => {
    // Arrange
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${validContentId}/view`,
      { method: 'PATCH' }
    );

    // Act
    const response = await PATCH(request, { params: { id: validContentId } });
    const data = await response.json();

    // Assert
    expect(response.status).toBe(401);
    expect(data).toEqual({
      success: false,
      error: 'Authentication required',
    });
    expect(Content.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('returns 400 when content ID is invalid', async () => {
    // Arrange
    const invalidContentId = 'invalid-id-123';

    mockGetServerSession.mockResolvedValue(mockSession as any);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${invalidContentId}/view`,
      { method: 'PATCH' }
    );

    // Act
    const response = await PATCH(request, {
      params: { id: invalidContentId },
    });
    const data = await response.json();

    // Assert
    expect(response.status).toBe(400);
    expect(data).toEqual({
      success: false,
      error: 'Invalid content ID',
    });
    expect(Content.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('returns 404 when content is not found', async () => {
    // Arrange
    mockGetServerSession.mockResolvedValue(mockSession as any);
    mockConnectDB.mockResolvedValue({} as any);
    (Content.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${validContentId}/view`,
      { method: 'PATCH' }
    );

    // Act
    const response = await PATCH(request, { params: { id: validContentId } });
    const data = await response.json();

    // Assert
    expect(response.status).toBe(404);
    expect(data).toEqual({
      success: false,
      error: 'Content not found',
    });
  });
});
