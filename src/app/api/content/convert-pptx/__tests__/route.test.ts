/**
 * Tests for POST /api/content/convert-pptx
 * PPTX to PDF conversion endpoint tests
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import { promises as fs } from 'fs';

// Mock libreoffice-convert BEFORE importing the route
jest.mock('libreoffice-convert', () => jest.fn());

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
    writeFile: jest.fn(),
    mkdir: jest.fn(),
    access: jest.fn(),
  },
}));

// Import the route AFTER all mocks are set up
import { POST } from '../route';
import convert from 'libreoffice-convert';

const mockConvert = convert as jest.MockedFunction<typeof convert>;
const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;
const mockFsReadFile = fs.readFile as jest.MockedFunction<typeof fs.readFile>;
const mockFsWriteFile = fs.writeFile as jest.MockedFunction<
  typeof fs.writeFile
>;
const mockFsMkdir = fs.mkdir as jest.MockedFunction<typeof fs.mkdir>;
const mockFsAccess = fs.access as jest.MockedFunction<typeof fs.access>;

describe('POST /api/content/convert-pptx', () => {
  const mockSession = {
    user: {
      id: '507f1f77bcf86cd799439011',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectDB.mockResolvedValue(undefined as never);
  });

  it('should successfully convert PPTX to PDF with valid fileUrl', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const mockPptxBuffer = Buffer.from('mock pptx content');
    const mockPdfBuffer = Buffer.from('mock pdf content');

    mockFsReadFile.mockResolvedValue(mockPptxBuffer);
    mockFsAccess.mockRejectedValue(new Error('File does not exist')); // No cache exists
    mockFsMkdir.mockResolvedValue(undefined);

    // Mock the libreoffice-convert callback
    mockConvert.mockImplementation(
      (
        input: Buffer,
        format: string,
        undefined: undefined,
        callback: (error: Error | null, result: Buffer) => void
      ) => {
        callback(null, mockPdfBuffer);
      }
    );

    mockFsWriteFile.mockResolvedValue(undefined);

    const request = new NextRequest('http://localhost:3000/api/content/convert-pptx', {
      method: 'POST',
      body: JSON.stringify({
        fileUrl: '/uploads/test-presentation.pptx',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.pdfUrl).toMatch(/\/uploads\/converted\/.*\.pdf$/);
    expect(mockConvert).toHaveBeenCalled();
  });

  it('should return 401 if user is not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/content/convert-pptx', {
      method: 'POST',
      body: JSON.stringify({
        fileUrl: '/uploads/test.pptx',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  it('should return 400 for empty fileUrl', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const request = new NextRequest('http://localhost:3000/api/content/convert-pptx', {
      method: 'POST',
      body: JSON.stringify({
        fileUrl: '',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.errors).toBeDefined();
  });

  it('should return 400 for missing fileUrl', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const request = new NextRequest('http://localhost:3000/api/content/convert-pptx', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
  });

  it('should return 404 if PPTX file is not found on disk', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);
    mockFsAccess.mockRejectedValue(new Error('File does not exist')); // No cache
    mockFsReadFile.mockRejectedValue(new Error('ENOENT: no such file or directory'));

    const request = new NextRequest('http://localhost:3000/api/content/convert-pptx', {
      method: 'POST',
      body: JSON.stringify({
        fileUrl: '/uploads/nonexistent.pptx',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toContain('not found');
  });

  it('should return cached PDF if it already exists', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    // Mock cache file exists
    mockFsAccess.mockResolvedValue(undefined);

    const request = new NextRequest('http://localhost:3000/api/content/convert-pptx', {
      method: 'POST',
      body: JSON.stringify({
        fileUrl: '/uploads/cached-presentation.pptx',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.pdfUrl).toMatch(/\/uploads\/converted\/.*\.pdf$/);
    expect(mockConvert).not.toHaveBeenCalled(); // Should not convert if cached
  });

  it('should handle conversion errors gracefully', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);

    const mockPptxBuffer = Buffer.from('mock pptx content');

    mockFsReadFile.mockResolvedValue(mockPptxBuffer);
    mockFsAccess.mockRejectedValue(new Error('File does not exist')); // No cache
    mockFsMkdir.mockResolvedValue(undefined);

    // Mock conversion failure
    mockConvert.mockImplementation(
      (
        input: Buffer,
        format: string,
        undefined: undefined,
        callback: (error: Error | null, result: Buffer) => void
      ) => {
        callback(new Error('Conversion failed'), Buffer.from(''));
      }
    );

    const request = new NextRequest('http://localhost:3000/api/content/convert-pptx', {
      method: 'POST',
      body: JSON.stringify({
        fileUrl: '/uploads/corrupt.pptx',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Conversion failed');
  });
});
