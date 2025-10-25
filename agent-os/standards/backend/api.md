# API Endpoint Standards and Conventions

## Context

API design patterns and conventions for Agent OS projects using Next.js App Router.

## RESTful Design Principles

- **RESTful Design**: Follow REST principles with clear resource-based URLs and appropriate HTTP methods (GET, POST, PUT, PATCH, DELETE)
- **Consistent Naming**: Use consistent, lowercase, hyphenated or underscored naming conventions for endpoints across the API
- **Versioning**: Implement API versioning strategy (URL path or headers) to manage breaking changes without disrupting existing clients
- **Plural Nouns**: Use plural nouns for resource endpoints (e.g., `/users`, `/products`) for consistency
- **Nested Resources**: Limit nesting depth to 2-3 levels maximum to keep URLs readable and maintainable
- **Query Parameters**: Use query parameters for filtering, sorting, pagination, and search rather than creating separate endpoints
- **HTTP Status Codes**: Return appropriate, consistent HTTP status codes that accurately reflect the response (200, 201, 400, 404, 500, etc.)
- **Rate Limiting Headers**: Include rate limit information in response headers to help clients manage their usage

## Next.js App Router API Routes

### File Structure
- Use the `app/api` directory for API routes
- Create `route.ts` files for API endpoints
- Use folder structure for route organization
- Keep route handlers focused and concise

### HTTP Methods
```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';

// GET /api/users
export async function GET(request: NextRequest) {
  // Handle GET request
}

// POST /api/users
export async function POST(request: NextRequest) {
  // Handle POST request
}
```

### Dynamic Routes
```typescript
// app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';

// GET /api/users/:id
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const userId = params.id;
  // Handle GET request for specific user
}

// PATCH /api/users/:id
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Handle PATCH request
}

// DELETE /api/users/:id
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Handle DELETE request
}
```

## Request Validation with Zod

### Input Validation
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const CreateUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  role: z.enum(['user', 'admin']).default('user')
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request data
    const validatedData = CreateUserSchema.parse(body);
    
    // Process validated data
    const user = await createUser(validatedData);
    
    return NextResponse.json(
      { success: true, user },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          errors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## Response Standards

### Success Responses
```typescript
// 200 OK - Successful GET
{
  "success": true,
  "data": { /* resource data */ }
}

// 201 Created - Successful POST
{
  "success": true,
  "data": { /* created resource */ },
  "id": "resource-id"
}

// 204 No Content - Successful DELETE
// Empty response body
```

### Error Responses
```typescript
// 400 Bad Request - Validation error
{
  "success": false,
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}

// 401 Unauthorized - Authentication required
{
  "success": false,
  "error": "Authentication required"
}

// 403 Forbidden - Insufficient permissions
{
  "success": false,
  "error": "Insufficient permissions"
}

// 404 Not Found - Resource not found
{
  "success": false,
  "error": "Resource not found"
}

// 500 Internal Server Error - Server error
{
  "success": false,
  "error": "Internal server error"
}
```

## Pagination

### Query Parameters
```typescript
// GET /api/users?page=1&limit=10&sort=createdAt&order=desc

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const sort = searchParams.get('sort') || 'createdAt';
  const order = searchParams.get('order') || 'desc';
  
  // Fetch paginated data
  const users = await fetchUsers({ page, limit, sort, order });
  
  return NextResponse.json({
    success: true,
    data: users.items,
    pagination: {
      page,
      limit,
      total: users.total,
      totalPages: Math.ceil(users.total / limit)
    }
  });
}
```

## Authentication & Authorization

### Protected Routes
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

export async function GET(request: NextRequest) {
  const session = await getServerSession();
  
  if (!session) {
    return NextResponse.json(
      { success: false, error: 'Authentication required' },
      { status: 401 }
    );
  }
  
  // Check user role
  if (session.user.role !== 'admin') {
    return NextResponse.json(
      { success: false, error: 'Insufficient permissions' },
      { status: 403 }
    );
  }
  
  // Handle authorized request
}
```

## Error Handling

### Centralized Error Handler
```typescript
export function handleApiError(error: unknown) {
  console.error('API Error:', error);
  
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      {
        success: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      },
      { status: 400 }
    );
  }
  
  if (error instanceof Error && error.message.includes('not found')) {
    return NextResponse.json(
      { success: false, error: 'Resource not found' },
      { status: 404 }
    );
  }
  
  return NextResponse.json(
    { success: false, error: 'Internal server error' },
    { status: 500 }
  );
}

// Usage
export async function GET(request: NextRequest) {
  try {
    // Handle request
  } catch (error) {
    return handleApiError(error);
  }
}
```

## HTTP Status Codes

### Common Status Codes
- **200 OK**: Successful GET, PUT, PATCH requests
- **201 Created**: Successful POST request creating a resource
- **204 No Content**: Successful DELETE request
- **400 Bad Request**: Validation errors, malformed requests
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Authenticated but insufficient permissions
- **404 Not Found**: Resource not found
- **409 Conflict**: Resource conflict (e.g., duplicate entry)
- **422 Unprocessable Entity**: Validation errors (alternative to 400)
- **500 Internal Server Error**: Server-side error
- **503 Service Unavailable**: Temporary service unavailability

## Best Practices

### Security
- Always validate input data with Zod
- Implement authentication for protected routes
- Use environment variables for sensitive data
- Implement rate limiting
- Sanitize user inputs
- Use HTTPS in production

### Performance
- Implement caching where appropriate
- Use database indexes for frequently queried fields
- Implement pagination for large datasets
- Optimize database queries
- Use connection pooling

### Documentation
- Document all API endpoints
- Provide clear error messages
- Include example requests and responses
- Document authentication requirements
- Keep API documentation up-to-date
