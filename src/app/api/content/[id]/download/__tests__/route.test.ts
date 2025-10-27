/**
 * Tests for POST /api/content/[id]/download endpoint
 * Tests download count increment and file serving functionality
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { POST } from '../route';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import { promises as fs } from 'fs';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/Content');
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
  },
}));

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;
const mockReadFile = fs.readFile as jest.MockedFunction<typeof fs.readFile>;

describe('POST /api/content/[id]/download', () => {
  const validContentId = '507f1f77bcf86cd799439011';
  const mockSession = {
    user: {
      id: 'user123',
      email: 'test@example.com',
      name: 'Test User',
    },
  };

  const mockContent = {
    _id: validContentId,
    title: 'Test Content',
    fileName: 'test-file.pdf',
    fileUrl: '/uploads/test-file.pdf',
    downloadCount: 5,
    externalUrl: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should increment download count and serve file for authenticated user', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock database connection
    mockConnectDB.mockResolvedValue({} as any);

    // Mock Content.findById
    (Content.findById as jest.Mock).mockResolvedValue(mockContent);

    // Mock Content.findByIdAndUpdate
    const updatedContent = { ...mockContent, downloadCount: 6 };
    (Content.findByIdAndUpdate as jest.Mock).mockResolvedValue(updatedContent);

    // Mock file read
    const fileBuffer = Buffer.from('PDF file content');
    mockReadFile.mockResolvedValue(fileBuffer);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${validContentId}/download`,
      { method: 'POST' }
    );

    const response = await POST(request, { params: { id: validContentId } });
    const arrayBuffer = await response.arrayBuffer();
    const responseBuffer = Buffer.from(arrayBuffer);

    expect(mockGetServerSession).toHaveBeenCalled();
    expect(mockConnectDB).toHaveBeenCalled();
    expect(Content.findById).toHaveBeenCalledWith(validContentId);
    expect(Content.findByIdAndUpdate).toHaveBeenCalledWith(
      validContentId,
      { $inc: { downloadCount: 1 } },
      { new: true }
    );
    expect(mockReadFile).toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Disposition')).toContain(
      'attachment; filename="test-file.pdf"'
    );
    expect(responseBuffer).toEqual(fileBuffer);
  });

  it('should return 401 when user is not authenticated', async () => {
    // Mock no session
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${validContentId}/download`,
      { method: 'POST' }
    );

    const response = await POST(request, { params: { id: validContentId } });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data).toEqual({
      success: false,
      error: 'Authentication required',
    });
    expect(Content.findById).not.toHaveBeenCalled();
  });

  it('should return 403 when content has externalUrl (not downloadable)', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock database connection
    mockConnectDB.mockResolvedValue({} as any);

    // Mock Content.findById with external URL
    const externalContent = {
      _id: validContentId,
      title: 'External Content',
      externalUrl: 'https://example.com/resource',
      fileUrl: null,
      fileName: null,
    };
    (Content.findById as jest.Mock).mockResolvedValue(externalContent);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${validContentId}/download`,
      { method: 'POST' }
    );

    const response = await POST(request, { params: { id: validContentId } });
    const data = await response.json();

    expect(response.status).toBe(403);
    expect(data).toEqual({
      success: false,
      error: 'Cannot download external links. Please visit the external URL.',
    });
    expect(Content.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('should return 404 when content is not found', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock database connection
    mockConnectDB.mockResolvedValue({} as any);

    // Mock Content.findById returning null
    (Content.findById as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${validContentId}/download`,
      { method: 'POST' }
    );

    const response = await POST(request, { params: { id: validContentId } });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data).toEqual({
      success: false,
      error: 'Content not found',
    });
    expect(Content.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid content ID format', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    const invalidContentId = 'invalid-id';

    const request = new NextRequest(
      `http://localhost:3000/api/content/${invalidContentId}/download`,
      { method: 'POST' }
    );

    const response = await POST(request, { params: { id: invalidContentId } });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data).toEqual({
      success: false,
      error: 'Invalid content ID',
    });
    expect(Content.findById).not.toHaveBeenCalled();
  });

  it('should set proper Content-Type header based on file extension', async () => {
    // Mock authentication
    mockGetServerSession.mockResolvedValue(mockSession as any);

    // Mock database connection
    mockConnectDB.mockResolvedValue({} as any);

    // Mock Content.findById with PPTX file
    const pptxContent = {
      _id: validContentId,
      title: 'Test Presentation',
      fileName: 'test-presentation.pptx',
      fileUrl: '/uploads/test-presentation.pptx',
      downloadCount: 0,
      externalUrl: null,
    };
    (Content.findById as jest.Mock).mockResolvedValue(pptxContent);

    // Mock Content.findByIdAndUpdate
    const updatedContent = { ...pptxContent, downloadCount: 1 };
    (Content.findByIdAndUpdate as jest.Mock).mockResolvedValue(updatedContent);

    // Mock file read
    const fileBuffer = Buffer.from('PPTX file content');
    mockReadFile.mockResolvedValue(fileBuffer);

    const request = new NextRequest(
      `http://localhost:3000/api/content/${validContentId}/download`,
      { method: 'POST' }
    );

    const response = await POST(request, { params: { id: validContentId } });

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe(
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    );
  });
});
