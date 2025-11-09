/**
 * Centralized Error Handler Tests
 * Tests the error handler utility for consistent API error responses
 * Validates error sanitization, custom error classes, and helper functions
 * @jest-environment node
 */

import { NextResponse } from 'next/server';
import { z } from 'zod';
import mongoose from 'mongoose';
import {
  handleApiError,
  ApiError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ValidationError,
  ConflictError,
  requireAuth,
  requireOwnership,
  validateObjectId,
} from '@/lib/api/error-handler';

describe('Error Handler Utility', () => {
  describe('handleApiError', () => {
    it('handles Zod validation errors with field-specific messages', async () => {
      const schema = z.object({
        email: z.string().email('Invalid email'),
        age: z.number().min(18, 'Must be 18 or older'),
      });

      try {
        schema.parse({ email: 'invalid', age: 15 });
      } catch (error) {
        const response = handleApiError(error);
        expect(response.status).toBe(400);

        const data = await response.json();
        expect(data.success).toBe(false);
        expect(data.errors).toBeDefined();
        expect(Array.isArray(data.errors)).toBe(true);
      }
    });

    it('handles custom ApiError with specific status code', async () => {
      const error = new ApiError('Custom error message', 422, 'CUSTOM_ERROR');
      const response = handleApiError(error);

      expect(response.status).toBe(422);
      expect(response).toBeInstanceOf(NextResponse);

      const data = await response.json();
      expect(data.success).toBe(false);
      expect(data.error).toBe('Custom error message');
      expect(data.code).toBe('CUSTOM_ERROR');
    });

    it('handles AuthenticationError with 401 status', async () => {
      const error = new AuthenticationError();
      const response = handleApiError(error);

      expect(response.status).toBe(401);

      const data = await response.json();
      expect(data.success).toBe(false);
      expect(data.error).toBe('Authentication required');
    });

    it('handles AuthorizationError with 403 status', async () => {
      const error = new AuthorizationError();
      const response = handleApiError(error);

      expect(response.status).toBe(403);

      const data = await response.json();
      expect(data.success).toBe(false);
    });

    it('handles NotFoundError with 404 status', async () => {
      const error = new NotFoundError('Content', '123');
      const response = handleApiError(error);

      expect(response.status).toBe(404);

      const data = await response.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain('Content');
    });

    it('handles ValidationError with 400 status', async () => {
      const error = new ValidationError('Field is required', 'fieldName');
      const response = handleApiError(error);

      expect(response.status).toBe(400);

      const data = await response.json();
      expect(data.success).toBe(false);
    });

    it('handles ConflictError with 409 status', async () => {
      const error = new ConflictError('Resource already exists');
      const response = handleApiError(error);

      expect(response.status).toBe(409);

      const data = await response.json();
      expect(data.success).toBe(false);
    });

    it('handles Mongoose CastError with 400 status', async () => {
      const error = new mongoose.Error.CastError('ObjectId', 'invalid-id', 'id');
      const response = handleApiError(error);

      expect(response.status).toBe(400);

      const data = await response.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain('Invalid');
    });

    it('returns 500 for unknown errors', async () => {
      const error = new Error('Unknown error');
      const response = handleApiError(error);

      expect(response.status).toBe(500);

      const data = await response.json();
      expect(data.success).toBe(false);
    });
  });

  describe('requireAuth', () => {
    it('throws AuthenticationError when session is null', () => {
      expect(() => {
        requireAuth(null);
      }).toThrow(AuthenticationError);
    });

    it('throws AuthenticationError when user is missing', () => {
      expect(() => {
        requireAuth({ expires: '2025-12-31' });
      }).toThrow(AuthenticationError);
    });

    it('does not throw when session and user exist', () => {
      expect(() => {
        requireAuth({ user: { id: '123', email: 'test@example.com' }, expires: '2025-12-31' });
      }).not.toThrow();
    });
  });

  describe('requireOwnership', () => {
    it('throws AuthorizationError when user IDs do not match', () => {
      expect(() => {
        requireOwnership('user1', 'user2');
      }).toThrow(AuthorizationError);
    });

    it('does not throw when user IDs match', () => {
      expect(() => {
        requireOwnership('user123', 'user123');
      }).not.toThrow();
    });

    it('uses custom error message when provided', () => {
      try {
        requireOwnership('user1', 'user2', 'Custom permission error');
      } catch (error) {
        expect(error).toBeInstanceOf(AuthorizationError);
        if (error instanceof AuthorizationError) {
          expect(error.message).toBe('Custom permission error');
        }
      }
    });
  });

  describe('validateObjectId', () => {
    it('throws ValidationError for invalid ObjectId', () => {
      expect(() => {
        validateObjectId('invalid-id', 'content ID');
      }).toThrow(ValidationError);
    });

    it('does not throw for valid ObjectId', () => {
      const validId = new mongoose.Types.ObjectId().toString();
      expect(() => {
        validateObjectId(validId, 'content ID');
      }).not.toThrow();
    });

    it('includes field name in error message', () => {
      try {
        validateObjectId('invalid', 'content ID');
      } catch (error) {
        expect(error).toBeInstanceOf(ValidationError);
        if (error instanceof ValidationError) {
          expect(error.message).toContain('content ID');
        }
      }
    });
  });

  describe('Custom Error Classes', () => {
    it('creates AuthenticationError with default message', () => {
      const error = new AuthenticationError();
      expect(error.message).toBe('Authentication required');
      expect(error.statusCode).toBe(401);
      expect(error.code).toBe('AUTHENTICATION_REQUIRED');
    });

    it('creates AuthenticationError with custom message', () => {
      const error = new AuthenticationError('Custom auth error');
      expect(error.message).toBe('Custom auth error');
      expect(error.statusCode).toBe(401);
    });

    it('creates AuthorizationError with default message', () => {
      const error = new AuthorizationError();
      expect(error.message).toBe('You do not have permission to perform this action');
      expect(error.statusCode).toBe(403);
      expect(error.code).toBe('INSUFFICIENT_PERMISSIONS');
    });

    it('creates NotFoundError with resource name', () => {
      const error = new NotFoundError('Content');
      expect(error.message).toContain('Content');
      expect(error.message).toContain('not found');
      expect(error.statusCode).toBe(404);
    });

    it('creates NotFoundError with resource name and ID', () => {
      const error = new NotFoundError('Content', '123');
      expect(error.message).toContain('Content');
      expect(error.message).toContain('123');
      expect(error.statusCode).toBe(404);
    });

    it('creates ConflictError with message', () => {
      const error = new ConflictError('Duplicate entry');
      expect(error.message).toBe('Duplicate entry');
      expect(error.statusCode).toBe(409);
      expect(error.code).toBe('CONFLICT');
    });
  });
});
