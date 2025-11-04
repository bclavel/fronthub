/**
 * @jest-environment node
 *
 * Tests for secure file download API endpoint
 * Focus: Authentication checks and file delivery
 */

import { GET } from '@/app/api/files/download/[filename]/route';
import { getServerSession } from 'next-auth';
import { promises as fs } from 'fs';
import path from 'path';

// Mock dependencies
jest.mock('next-auth');
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
  },
}));

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockReadFile = fs.readFile as jest.MockedFunction<typeof fs.readFile>;

describe('GET /api/files/download/[filename]', () => {
  const mockRequest = {
    nextUrl: new URL('http://localhost:3000/api/files/download/test.pdf'),
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return 401 for unauthenticated requests', async () => {
    // Mock unauthenticated session
    mockGetServerSession.mockResolvedValue(null);

    const params = { filename: 'test.pdf' };
    const response = await GET(mockRequest, { params });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  it('should download file for authenticated user', async () => {
    // Mock authenticated session
    mockGetServerSession.mockResolvedValue({
      user: { id: 'user123', email: 'test@example.com' },
      expires: '2025-12-31',
    });

    // Mock file read
    const mockFileBuffer = Buffer.from('PDF content');
    mockReadFile.mockResolvedValue(mockFileBuffer);

    const params = { filename: 'test.pdf' };
    const response = await GET(mockRequest, { params });

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/pdf');
    expect(response.headers.get('Content-Disposition')).toContain('test.pdf');
  });

  it('should return 404 when file does not exist', async () => {
    // Mock authenticated session
    mockGetServerSession.mockResolvedValue({
      user: { id: 'user123', email: 'test@example.com' },
      expires: '2025-12-31',
    });

    // Mock file not found
    mockReadFile.mockRejectedValue(
      Object.assign(new Error('ENOENT'), { code: 'ENOENT' })
    );

    const params = { filename: 'nonexistent.pdf' };
    const response = await GET(mockRequest, { params });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe('File not found');
  });

  it('should reject directory traversal attempts', async () => {
    // Mock authenticated session
    mockGetServerSession.mockResolvedValue({
      user: { id: 'user123', email: 'test@example.com' },
      expires: '2025-12-31',
    });

    const params = { filename: '../../../etc/passwd' };
    const response = await GET(mockRequest, { params });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Invalid filename');
  });
});
