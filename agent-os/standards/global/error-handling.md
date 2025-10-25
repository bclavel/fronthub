# Error Handling Best Practices

## Context

Error handling patterns and conventions for Agent OS projects using Next.js, TypeScript, MongoDB, and Zod.

## General Principles

- **User-Friendly Messages**: Provide clear, actionable error messages to users without exposing technical details or security information
- **Fail Fast and Explicitly**: Validate input and check preconditions early; fail with clear error messages rather than allowing invalid state
- **Specific Exception Types**: Use specific exception/error types rather than generic ones to enable targeted handling
- **Centralized Error Handling**: Handle errors at appropriate boundaries (controllers, API layers) rather than scattering try-catch blocks everywhere
- **Graceful Degradation**: Design systems to degrade gracefully when non-critical services fail rather than breaking entirely
- **Retry Strategies**: Implement exponential backoff for transient failures in external service calls
- **Clean Up Resources**: Always clean up resources (file handles, connections) in finally blocks or equivalent mechanisms

## Zod Validation Errors

### Handling Zod Validation Errors

Zod provides structured validation errors that should be properly formatted for user feedback.

```typescript
import { z } from 'zod';
import { NextRequest, NextResponse } from 'next/server';

const UserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  age: z.number().min(18, 'Must be at least 18 years old').optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = UserSchema.parse(body);
    
    // Process validated data
    return NextResponse.json({ success: true, data: validatedData });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          errors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code
          }))
        },
        { status: 400 }
      );
    }
    
    // Handle other errors
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### Client-Side Zod Error Handling

```typescript
'use client';

import { z } from 'zod';
import { useState } from 'react';

const FormSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormData = z.infer<typeof FormSchema>;

export function LoginForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (data: FormData) => {
    try {
      // Validate data
      const validatedData = FormSchema.parse(data);
      
      // Clear previous errors
      setErrors({});
      
      // Submit to API
      await submitLogin(validatedData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
    }
  };

  return (
    <form>
      {/* Form fields with error display */}
      {errors.email && <span className="text-red-500">{errors.email}</span>}
    </form>
  );
}
```

## Next.js API Routes Error Handling

### Centralized Error Handler

Create a centralized error handler for consistent error responses:

```typescript
// lib/api/error-handler.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import mongoose from 'mongoose';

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

export function handleApiError(error: unknown) {
  console.error('API Error:', error);

  // Zod validation errors
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      {
        success: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      },
      { status: 400 }
    );
  }

  // Custom API errors
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        code: error.code
      },
      { status: error.statusCode }
    );
  }

  // Mongoose validation errors
  if (error instanceof mongoose.Error.ValidationError) {
    return NextResponse.json(
      {
        success: false,
        errors: Object.keys(error.errors).map(field => ({
          field,
          message: error.errors[field].message
        }))
      },
      { status: 400 }
    );
  }

  // Mongoose duplicate key errors
  if (error instanceof Error && 'code' in error && error.code === 11000) {
    return NextResponse.json(
      {
        success: false,
        error: 'Duplicate entry detected',
        code: 'DUPLICATE_KEY'
      },
      { status: 409 }
    );
  }

  // Mongoose cast errors
  if (error instanceof mongoose.Error.CastError) {
    return NextResponse.json(
      {
        success: false,
        error: `Invalid ${error.path}: ${error.value}`,
        code: 'INVALID_ID'
      },
      { status: 400 }
    );
  }

  // Generic errors
  if (error instanceof Error) {
    // Don't expose internal error messages in production
    const message = process.env.NODE_ENV === 'development' 
      ? error.message 
      : 'Internal server error';
    
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }

  // Unknown errors
  return NextResponse.json(
    { success: false, error: 'An unexpected error occurred' },
    { status: 500 }
  );
}
```

### Using the Centralized Error Handler

```typescript
// app/api/users/route.ts
import { NextRequest } from 'next/server';
import { handleApiError, ApiError } from '@/lib/api/error-handler';
import { UserSchema } from '@/lib/schemas/user';
import { User } from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate with Zod
    const validatedData = UserSchema.parse(body);
    
    // Check if user exists
    const existingUser = await User.findOne({ email: validatedData.email });
    if (existingUser) {
      throw new ApiError('User already exists', 409, 'USER_EXISTS');
    }
    
    // Create user
    const user = new User(validatedData);
    await user.save();
    
    return NextResponse.json({ success: true, user }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
```

## MongoDB/Mongoose Error Handling

### Mongoose Pre-Save Error Handling

```typescript
import mongoose, { Schema } from 'mongoose';

const UserSchema = new Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    validate: {
      validator: function(v: string) {
        return /^\S+@\S+\.\S+$/.test(v);
      },
      message: 'Invalid email format'
    }
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters']
  }
});

// Pre-save middleware with error handling
UserSchema.pre('save', async function(next) {
  try {
    if (this.isModified('password')) {
      // Hash password
      const bcrypt = await import('bcrypt');
      this.password = await bcrypt.hash(this.password, 10);
    }
    next();
  } catch (error) {
    next(error as Error);
  }
});

export const User = mongoose.model('User', UserSchema);
```

### Database Connection Error Handling

```typescript
// lib/mongodb.ts
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error('Please define MONGODB_URI environment variable');
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts)
      .then((mongoose) => {
        console.log('MongoDB connected successfully');
        return mongoose;
      })
      .catch((error) => {
        console.error('MongoDB connection error:', error);
        cached.promise = null;
        throw new Error('Failed to connect to database');
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
```

## React Error Boundaries

### Error Boundary Component

```typescript
'use client';

import React, { Component, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    
    // Log to error reporting service (e.g., Sentry)
    // logErrorToService(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
          <p className="text-gray-600 mb-4">
            We're sorry for the inconvenience. Please try refreshing the page.
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### Next.js Error Page

```typescript
// app/error.tsx
'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h2 className="text-2xl font-bold mb-4">Something went wrong!</h2>
      <p className="text-gray-600 mb-4">
        {process.env.NODE_ENV === 'development' 
          ? error.message 
          : 'An unexpected error occurred'}
      </p>
      <button
        onClick={reset}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
        Try again
      </button>
    </div>
  );
}
```

## Async Error Handling

### Promise Error Handling

```typescript
// Good: Explicit error handling
async function fetchUserData(userId: string) {
  try {
    const response = await fetch(`/api/users/${userId}`);
    
    if (!response.ok) {
      throw new ApiError(
        `Failed to fetch user: ${response.statusText}`,
        response.status
      );
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    console.error('Unexpected error fetching user:', error);
    throw new ApiError('Failed to fetch user data', 500);
  }
}

// Usage with error handling
async function loadUserProfile() {
  try {
    const user = await fetchUserData('123');
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 404) {
      // Handle not found
      return null;
    }
    // Re-throw for higher-level handling
    throw error;
  }
}
```

### Retry Logic with Exponential Backoff

```typescript
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (i < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, i);
        console.log(`Retry ${i + 1}/${maxRetries} after ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError!;
}

// Usage
const data = await retryWithBackoff(
  () => fetch('/api/external-service').then(r => r.json()),
  3,
  1000
);
```

## TypeScript Error Types

### Custom Error Types

```typescript
// lib/errors.ts

export class ValidationError extends Error {
  constructor(
    message: string,
    public field?: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends Error {
  constructor(message: string = 'Authentication required') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends Error {
  constructor(message: string = 'Insufficient permissions') {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends Error {
  constructor(
    resource: string,
    id?: string
  ) {
    super(`${resource}${id ? ` with id ${id}` : ''} not found`);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}
```

## Best Practices Summary

### Do's ✅
- Always validate input with Zod before processing
- Use specific error types for different scenarios
- Log errors with context (user ID, request ID, etc.)
- Return user-friendly error messages
- Use centralized error handling
- Implement retry logic for transient failures
- Clean up resources in finally blocks
- Use TypeScript strict mode for better error catching

### Don'ts ❌
- Don't expose internal error details to users
- Don't ignore errors silently
- Don't use generic catch-all error handlers without logging
- Don't return stack traces in production
- Don't mix validation logic with business logic
- Don't catch errors you can't handle
- Don't forget to handle async errors

### Error Response Format

Always use a consistent error response format:

```typescript
// Success response
{
  "success": true,
  "data": { /* ... */ }
}

// Error response
{
  "success": false,
  "error": "User-friendly error message",
  "code": "ERROR_CODE", // Optional
  "errors": [ // For validation errors
    {
      "field": "email",
      "message": "Invalid email format",
      "code": "invalid_string"
    }
  ]
}
```
