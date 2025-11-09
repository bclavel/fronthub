/**
 * Centralized API Error Handler
 * Provides consistent error response formatting across all API endpoints
 * Handles Zod validation errors, MongoDB errors, and generic errors
 * Sanitizes error messages to prevent exposing internal details
 */

import { NextResponse } from 'next/server';
import { z } from 'zod';
import mongoose from 'mongoose';

/**
 * Custom API Error class for explicit error handling
 * Use this to throw errors with specific HTTP status codes
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Authentication error - 401 Unauthorized
 */
export class AuthenticationError extends ApiError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_REQUIRED');
    this.name = 'AuthenticationError';
  }
}

/**
 * Authorization error - 403 Forbidden
 */
export class AuthorizationError extends ApiError {
  constructor(message: string = 'You do not have permission to perform this action') {
    super(message, 403, 'INSUFFICIENT_PERMISSIONS');
    this.name = 'AuthorizationError';
  }
}

/**
 * Not found error - 404
 */
export class NotFoundError extends ApiError {
  constructor(resource: string = 'Resource', id?: string) {
    const message = id ? `${resource} with id ${id} not found` : `${resource} not found`;
    super(message, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

/**
 * Validation error - 400 Bad Request
 */
export class ValidationError extends ApiError {
  constructor(message: string, public field?: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

/**
 * Conflict error - 409 Conflict (e.g., duplicate entries)
 */
export class ConflictError extends ApiError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
    this.name = 'ConflictError';
  }
}

/**
 * Centralized error handler for API routes
 * Converts various error types into consistent NextResponse format
 * Sanitizes error messages to prevent exposing internal details
 *
 * @param error - The error to handle (can be any type)
 * @returns NextResponse with standardized error format
 */
export function handleApiError(error: unknown): NextResponse {
  console.error('API Error:', error);

  // Zod validation errors - 400 Bad Request
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      {
        success: false,
        errors: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        })),
      },
      { status: 400 }
    );
  }

  // Custom API errors with specific status codes
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        code: error.code,
      },
      { status: error.statusCode }
    );
  }

  // Mongoose validation errors - 400 Bad Request
  if (error instanceof mongoose.Error.ValidationError) {
    return NextResponse.json(
      {
        success: false,
        errors: Object.keys(error.errors).map((field) => ({
          field,
          message: error.errors[field].message,
        })),
      },
      { status: 400 }
    );
  }

  // Mongoose duplicate key errors - 409 Conflict
  if (error instanceof Error && 'code' in error && (error as any).code === 11000) {
    // Extract field name from duplicate key error if possible
    const match = error.message.match(/index: (\w+)_/);
    const field = match ? match[1] : 'field';

    return NextResponse.json(
      {
        success: false,
        error: `This ${field} already exists`,
        code: 'DUPLICATE_KEY',
      },
      { status: 409 }
    );
  }

  // Mongoose cast errors (invalid ObjectId) - 400 Bad Request
  if (error instanceof mongoose.Error.CastError) {
    return NextResponse.json(
      {
        success: false,
        error: `Invalid ${error.path} format`,
        code: 'INVALID_ID',
      },
      { status: 400 }
    );
  }

  // Generic Error instances
  if (error instanceof Error) {
    // Check for specific error patterns and sanitize
    const sanitizedMessage = sanitizeErrorMessage(error.message);

    // In production, don't expose internal error details
    const message = process.env.NODE_ENV === 'production'
      ? 'An error occurred while processing your request'
      : sanitizedMessage;

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }

  // Unknown errors - 500 Internal Server Error
  return NextResponse.json(
    {
      success: false,
      error: 'An unexpected error occurred',
    },
    { status: 500 }
  );
}

/**
 * Sanitizes error messages to remove sensitive information
 * Prevents exposure of:
 * - Database connection strings
 * - Internal file paths
 * - Stack traces
 * - Environment variables
 *
 * @param message - The error message to sanitize
 * @returns Sanitized error message
 */
function sanitizeErrorMessage(message: string): string {
  // Remove MongoDB connection strings
  let sanitized = message.replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[DATABASE_URL]');

  // Remove file system paths
  sanitized = sanitized.replace(/\/[\w\-_\/\.]+\/[\w\-_\.]+\.(ts|js|tsx|jsx)/gi, '[FILE_PATH]');

  // Remove internal server details
  sanitized = sanitized.replace(/at\s+[\w\.]+\s+\([^)]+\)/gi, '');

  // Remove environment variable names
  sanitized = sanitized.replace(/process\.env\.\w+/gi, '[ENV_VAR]');

  // Provide generic message if heavily sanitized
  if (sanitized.length < 10 || sanitized.includes('[DATABASE_URL]')) {
    return 'Failed to process request';
  }

  return sanitized.trim();
}

/**
 * Validates authentication and throws AuthenticationError if not authenticated
 * Helper function for protecting API routes
 *
 * @param session - NextAuth session object
 * @throws AuthenticationError if session is null or user is missing
 */
export function requireAuth(session: any): asserts session is { user: { id: string; email: string } } {
  if (!session || !session.user) {
    throw new AuthenticationError();
  }
}

/**
 * Validates authorization for resource ownership
 * Throws AuthorizationError if user doesn't own the resource
 *
 * @param userId - Current user's ID from session
 * @param resourceOwnerId - Resource owner's ID
 * @param errorMessage - Optional custom error message
 * @throws AuthorizationError if user doesn't own the resource
 */
export function requireOwnership(
  userId: string,
  resourceOwnerId: string,
  errorMessage?: string
): void {
  if (userId !== resourceOwnerId.toString()) {
    throw new AuthorizationError(
      errorMessage || 'You do not have permission to access this resource'
    );
  }
}

/**
 * Validates MongoDB ObjectId format
 * Throws ValidationError if ID is invalid
 *
 * @param id - The ID to validate
 * @param fieldName - The field name for error message
 * @throws ValidationError if ID format is invalid
 */
export function validateObjectId(id: string, fieldName: string = 'ID'): void {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ValidationError(`Invalid ${fieldName} format`, fieldName.toLowerCase());
  }
}

/**
 * Example usage in an API route:
 *
 * export async function GET(request: NextRequest) {
 *   try {
 *     const session = await getServerSession(authOptions);
 *     requireAuth(session);
 *
 *     await connectDB();
 *
 *     const content = await Content.findById(id);
 *     if (!content) {
 *       throw new NotFoundError('Content', id);
 *     }
 *
 *     return NextResponse.json({ success: true, data: content });
 *   } catch (error) {
 *     return handleApiError(error);
 *   }
 * }
 */
