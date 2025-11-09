/**
 * API Error Handling Tests
 * Tests comprehensive error response patterns across all API endpoints
 * Validates consistent error format, HTTP status codes, and user-friendly messages
 */

/**
 * @jest-environment node
 */

import { NextRequest, NextResponse } from 'next/server';

// Mock NextAuth before importing routes
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(),
}));

// Mock MongoDB connection
jest.mock('@/lib/db/mongodb', () => ({
  connectDB: jest.fn().mockResolvedValue(undefined),
}));

// Mock Content model
jest.mock('@/lib/models/Content', () => ({
  __esModule: true,
  default: {
    find: jest.fn(),
    findById: jest.fn(),
    countDocuments: jest.fn(),
  },
}));

import { GET as exploreGET } from '@/app/api/content/explore/route';
import { POST as submitPOST } from '@/app/api/content/submit/route';
import { GET as contentGET } from '@/app/api/content/[id]/route';
import { getServerSession } from 'next-auth';
import Content from '@/lib/models/Content';

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>;

describe('API Error Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Consistent Error Response Format', () => {
    it('returns standardized error format with success flag and error message', async () => {
      // Mock unauthenticated session
      mockGetServerSession.mockResolvedValue(null);

      const request = new NextRequest('http://localhost:3000/api/content/explore');
      const response = await exploreGET(request);
      const data = await response.json();

      // Verify consistent error format
      expect(data).toHaveProperty('success', false);
      expect(data).toHaveProperty('error');
      expect(typeof data.error).toBe('string');
      expect(data.error).toBe('Authentication required');
    });

    it('returns field-specific errors for validation failures', async () => {
      // Mock authenticated session
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: new Date(Date.now() + 86400000).toISOString(),
      });

      // Create request with invalid query parameters
      const request = new NextRequest('http://localhost:3000/api/content/explore?page=invalid&limit=200');
      const response = await exploreGET(request);
      const data = await response.json();

      // Verify validation error format
      expect(data).toHaveProperty('success', false);
      expect(data).toHaveProperty('errors');
      expect(Array.isArray(data.errors)).toBe(true);

      if (data.errors && data.errors.length > 0) {
        expect(data.errors[0]).toHaveProperty('field');
        expect(data.errors[0]).toHaveProperty('message');
      }
    });
  });

  describe('HTTP Status Codes', () => {
    it('returns 401 for unauthenticated requests', async () => {
      mockGetServerSession.mockResolvedValue(null);

      const request = new NextRequest('http://localhost:3000/api/content/explore');
      const response = await exploreGET(request);

      expect(response.status).toBe(401);

      const data = await response.json();
      expect(data.error).toBe('Authentication required');
    });

    it('returns 400 for validation errors', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: new Date(Date.now() + 86400000).toISOString(),
      });

      // Request with invalid parameters
      const request = new NextRequest('http://localhost:3000/api/content/explore?limit=500');
      const response = await exploreGET(request);

      expect(response.status).toBe(400);
    });

    it('returns 404 for not found resources', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: new Date(Date.now() + 86400000).toISOString(),
      });

      // Mock Content.findById to return null
      (Content.findById as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      });

      const request = new NextRequest('http://localhost:3000/api/content/123456789012345678901234');
      const response = await contentGET(request, { params: { id: '123456789012345678901234' } });

      expect(response.status).toBe(404);

      const data = await response.json();
      expect(data.error).toContain('not found');
    });

    it('returns 500 for internal server errors without exposing details', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: new Date(Date.now() + 86400000).toISOString(),
      });

      // Mock database error
      (Content.find as jest.Mock).mockImplementation(() => {
        throw new Error('Database connection failed: mongodb://localhost:27017');
      });

      const request = new NextRequest('http://localhost:3000/api/content/explore');
      const response = await exploreGET(request);

      expect(response.status).toBe(500);

      const data = await response.json();
      expect(data).toHaveProperty('success', false);
      expect(data).toHaveProperty('error');
      // Error message should not expose MongoDB connection string
      expect(data.error).not.toContain('mongodb://');
    });
  });

  describe('Zod Validation Error Messages', () => {
    it('returns field-specific validation errors from Zod schemas', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: new Date(Date.now() + 86400000).toISOString(),
      });

      // Test with multiple validation errors
      const request = new NextRequest('http://localhost:3000/api/content/explore?page=-1&limit=1000');
      const response = await exploreGET(request);
      const data = await response.json();

      expect(data.success).toBe(false);
      expect(data.errors).toBeDefined();

      if (data.errors) {
        // Verify each error has field and message
        data.errors.forEach((error: any) => {
          expect(error).toHaveProperty('field');
          expect(error).toHaveProperty('message');
          expect(typeof error.message).toBe('string');
          expect(error.message.length).toBeGreaterThan(0);
        });
      }
    });
  });

  describe('Database Error Sanitization', () => {
    it('sanitizes MongoDB errors and does not expose internal details', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: new Date(Date.now() + 86400000).toISOString(),
      });

      // Mock MongoDB error with sensitive information
      const mongoError = new Error('MongoError: connection refused at mongodb://internal-db:27017/production');
      (Content.find as jest.Mock).mockImplementation(() => {
        throw mongoError;
      });

      const request = new NextRequest('http://localhost:3000/api/content/explore');
      const response = await exploreGET(request);
      const data = await response.json();

      expect(data.success).toBe(false);
      // Should not expose MongoDB connection strings or internal paths
      expect(data.error).not.toContain('mongodb://');
      expect(data.error).not.toContain('internal-db');
      expect(data.error).not.toContain('27017');
      expect(data.error).not.toContain('production');
    });
  });

  describe('Error Handler Integration', () => {
    it('handles errors consistently across updated routes', async () => {
      mockGetServerSession.mockResolvedValue({
        user: { id: 'user123', email: 'test@example.com' },
        expires: new Date(Date.now() + 86400000).toISOString(),
      });

      // Mock Content.findById to return null for 404 test
      (Content.findById as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      });

      const request = new NextRequest('http://localhost:3000/api/content/123456789012345678901234');
      const response = await contentGET(request, { params: { id: '123456789012345678901234' } });

      expect(response.status).toBe(404);
      const data = await response.json();

      // Verify centralized error handler format
      expect(data).toHaveProperty('success', false);
      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('code');
      expect(data.code).toBe('NOT_FOUND');
    });
  });
});
