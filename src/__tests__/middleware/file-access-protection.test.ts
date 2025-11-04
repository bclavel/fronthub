/**
 * @jest-environment node
 *
 * Tests for file access protection middleware
 * Focus: Verifies that file downloads are protected by authentication
 * Total: 8 focused tests covering critical authentication and security scenarios
 *
 * NOTE: Next.js middleware cannot protect static files in /public/ directory.
 * This test verifies that file access goes through the authenticated API route
 * instead of direct static file access.
 */

import { GET } from '@/app/api/files/download/[filename]/route';
import { getServerSession } from 'next-auth';
import { promises as fs } from 'fs';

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

describe('File Access Protection Middleware', () => {
  const mockRequest = {
    nextUrl: new URL('http://localhost:3000/api/files/download/test.pdf'),
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Authentication Protection', () => {
    it('should block unauthenticated users from downloading files', async () => {
      // Mock unauthenticated session
      mockGetServerSession.mockResolvedValue(null);

      const params = { filename: 'document.pdf' };
      const response = await GET(mockRequest, { params });
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Authentication required');
    });

    it('should allow authenticated users to download files', async () => {
      // Mock authenticated session
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com', name: 'Test User' },
        expires: '2025-12-31',
      });

      // Mock file read
      const mockFileBuffer = Buffer.from('File content');
      mockReadFile.mockResolvedValue(mockFileBuffer);

      const params = { filename: 'presentation.pptx' };
      const response = await GET(mockRequest, { params });

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe(
        'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      );
      expect(mockReadFile).toHaveBeenCalledWith(
        expect.stringContaining('presentation.pptx')
      );
    });
  });

  describe('File Type Support', () => {
    it('should serve PDF files with correct content type', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: '2025-12-31',
      });

      const mockFileBuffer = Buffer.from('PDF content');
      mockReadFile.mockResolvedValue(mockFileBuffer);

      const params = { filename: 'report.pdf' };
      const response = await GET(mockRequest, { params });

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('application/pdf');
    });

    it('should serve PPTX files with correct content type', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: '2025-12-31',
      });

      const mockFileBuffer = Buffer.from('PPTX content');
      mockReadFile.mockResolvedValue(mockFileBuffer);

      const params = { filename: 'presentation.pptx' };
      const response = await GET(mockRequest, { params });

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe(
        'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      );
    });

    it('should serve thumbnail images with correct content type', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: '2025-12-31',
      });

      const mockFileBuffer = Buffer.from('JPG content');
      mockReadFile.mockResolvedValue(mockFileBuffer);

      const params = { filename: 'abc-123-thumb.jpg' };
      const response = await GET(mockRequest, { params });

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('image/jpeg');
    });
  });

  describe('Security Protection', () => {
    it('should prevent directory traversal attacks', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: '2025-12-31',
      });

      const maliciousFilenames = [
        '../../../etc/passwd',
        '..\\..\\..\\windows\\system32\\config\\sam',
        'file/with/slash',
        'file\\with\\backslash',
      ];

      for (const filename of maliciousFilenames) {
        const params = { filename };
        const response = await GET(mockRequest, { params });
        const data = await response.json();

        expect(response.status).toBe(400);
        expect(data.success).toBe(false);
        expect(data.error).toBe('Invalid filename');
      }
    });

    it('should return 404 for non-existent files', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: '2025-12-31',
      });

      // Mock file not found
      mockReadFile.mockRejectedValue(
        Object.assign(new Error('ENOENT'), { code: 'ENOENT' })
      );

      const params = { filename: 'missing-file.pdf' };
      const response = await GET(mockRequest, { params });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.success).toBe(false);
      expect(data.error).toBe('File not found');
    });
  });

  describe('File Delivery', () => {
    it('should include content-disposition header for file download', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: '2025-12-31',
      });

      const mockFileBuffer = Buffer.from('File content');
      mockReadFile.mockResolvedValue(mockFileBuffer);

      const params = { filename: 'document.pdf' };
      const response = await GET(mockRequest, { params });

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Disposition')).toContain(
        'attachment'
      );
      expect(response.headers.get('Content-Disposition')).toContain(
        'document.pdf'
      );
      expect(response.headers.get('Content-Length')).toBe(
        mockFileBuffer.length.toString()
      );
    });
  });
});
