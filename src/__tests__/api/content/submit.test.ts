/**
 * Tests for POST /api/content/submit endpoint
 * Covers critical API behaviors for content submission
 *
 * @jest-environment node
 */

import { POST } from '@/app/api/content/submit/route';
import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import { saveFileToDisk } from '@/lib/utils/fileUpload';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/Content');
jest.mock('@/lib/utils/fileUpload');

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;
const mockSaveFileToDisk = saveFileToDisk as jest.MockedFunction<
  typeof saveFileToDisk
>;

describe('POST /api/content/submit', () => {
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

    const formData = new FormData();
    formData.append('title', 'Test Content');

    const request = new NextRequest('http://localhost/api/content/submit', {
      method: 'POST',
      body: formData,
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  it('should successfully submit content with file upload', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);
    mockSaveFileToDisk.mockResolvedValue('/uploads/test-file.pdf');

    // Create a proper PDF file blob
    const fileContent = new ArrayBuffer(100);
    const file = new File([fileContent], 'test.pdf', {
      type: 'application/pdf',
    });

    // Mock the file size to be non-zero
    Object.defineProperty(file, 'size', {
      value: 100,
      writable: false,
    });

    const mockSave = jest.fn().mockResolvedValue({
      _id: 'content123',
      title: 'Test PDF',
      type: 'pdf',
      submittedAt: new Date('2024-10-25'),
    });

    (Content as any).mockImplementation(() => ({
      save: mockSave,
      _id: 'content123',
      title: 'Test PDF',
      type: 'pdf',
      submittedAt: new Date('2024-10-25'),
    }));

    const formData = new FormData();
    formData.append('title', 'Test PDF');
    formData.append('description', 'Test description');
    formData.append('file', file);
    formData.append('tags', JSON.stringify(['tag1', 'tag2']));

    const request = new NextRequest('http://localhost/api/content/submit', {
      method: 'POST',
      body: formData,
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data).toHaveProperty('id');
    expect(data.data).toHaveProperty('title');
    expect(data.data).toHaveProperty('type');
    expect(mockSave).toHaveBeenCalled();
  });

  it('should successfully submit content with external URL', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const mockSave = jest.fn().mockResolvedValue({
      _id: 'content456',
      title: 'External Link',
      type: 'link',
      submittedAt: new Date('2024-10-25'),
    });

    (Content as any).mockImplementation(() => ({
      save: mockSave,
      _id: 'content456',
      title: 'External Link',
      type: 'link',
      submittedAt: new Date('2024-10-25'),
    }));

    const formData = new FormData();
    formData.append('title', 'External Link');
    formData.append('externalUrl', 'https://example.com/resource');

    const request = new NextRequest('http://localhost/api/content/submit', {
      method: 'POST',
      body: formData,
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(mockSave).toHaveBeenCalled();
  });

  it('should return validation error when neither file nor URL provided', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const formData = new FormData();
    formData.append('title', 'Test Content');

    const request = new NextRequest('http://localhost/api/content/submit', {
      method: 'POST',
      body: formData,
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.errors).toBeDefined();
    expect(data.errors[0].field).toBe('file');
    expect(data.errors[0].message).toContain('required');
  });

  it('should return validation error for invalid file type', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const fileContent = new ArrayBuffer(100);
    const file = new File([fileContent], 'test.txt', {
      type: 'text/plain',
    });

    // Mock the file size to be non-zero
    Object.defineProperty(file, 'size', {
      value: 100,
      writable: false,
    });

    const formData = new FormData();
    formData.append('file', file);

    const request = new NextRequest('http://localhost/api/content/submit', {
      method: 'POST',
      body: formData,
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.errors).toBeDefined();
    expect(data.errors[0].message).toContain('PPT, PPTX, or PDF');
  });

  it('should return validation error for invalid URL format', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const formData = new FormData();
    formData.append('externalUrl', 'not-a-valid-url');

    const request = new NextRequest('http://localhost/api/content/submit', {
      method: 'POST',
      body: formData,
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.errors).toBeDefined();
    expect(data.errors[0].message).toContain('valid URL');
  });
});
