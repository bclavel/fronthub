# TypeScript Style Guide

## Context

TypeScript-specific code style rules for Next.js projects in Agent OS.

## General TypeScript Rules

### Type Annotations
- Use explicit type annotations for function parameters and return types
- Avoid `any` type - use `unknown` or specific types instead
- Use type inference for simple variable declarations when types are obvious
- Prefer interfaces over type aliases for object shapes
- Use type aliases for unions, primitives, and complex generic types

### Naming Conventions
- **Variables and Functions**: Use camelCase (e.g., `userProfile`, `calculateTotal`)
- **Classes and Interfaces**: Use PascalCase (e.g., `UserProfile`, `PaymentProcessor`)
- **Constants**: Use UPPER_SNAKE_CASE (e.g., `MAX_RETRY_COUNT`)
- **Private Members**: Prefix with underscore (e.g., `_privateMethod`)
- **Generic Types**: Use single uppercase letters (e.g., `T`, `K`, `V`)

### Type Definitions
- Define interfaces for component props
- Use generic types for reusable components
- Create type guards for runtime type checking
- Use discriminated unions for state management
- Use Zod schemas for runtime validation and type inference

## Next.js Specific Patterns

### File Structure
- Use `.tsx` extension for React components
- Use `.ts` extension for utility functions and types
- Place types in separate files when shared across components
- Use barrel exports (`index.ts`) for clean imports

### Component Patterns
- Use functional components with TypeScript
- Define props interfaces with descriptive names
- Use React.FC sparingly - prefer explicit return types
- Use proper typing for event handlers

### API Routes
- Type request and response objects
- Use proper HTTP status codes
- Validate request data with Zod schemas
- Handle errors with proper typing

### Data Fetching
- Type API responses
- Use proper error handling
- Implement loading and error states
- Use TypeScript with SWR or React Query

## Zod Schema Validation

### Schema Definition
- Define Zod schemas for all data structures
- Use schema inference for TypeScript types
- Implement runtime validation for API inputs
- Use schemas for form validation
- Create reusable schema components

### Schema Patterns
- Use `z.object()` for object validation
- Use `z.string()`, `z.number()`, `z.boolean()` for primitives
- Use `z.array()` for array validation
- Use `z.optional()` and `z.nullable()` for optional fields
- Use `z.enum()` for string literals
- Use `z.union()` for multiple types
- Use `z.refine()` for custom validation

### Error Handling
- Use Zod's built-in error messages
- Customize error messages for better UX
- Handle validation errors gracefully
- Provide meaningful feedback to users

## Code Examples

### Zod Schema with Type Inference
```typescript
import { z } from 'zod';

// Define schema
const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  age: z.number().min(18, 'Must be at least 18 years old').optional(),
  role: z.enum(['user', 'admin', 'moderator']).default('user'),
  preferences: z.object({
    theme: z.enum(['light', 'dark']).default('light'),
    notifications: z.boolean().default(true)
  }).optional()
});

// Infer TypeScript type from schema
type User = z.infer<typeof UserSchema>;

// Usage in API route
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const userData = UserSchema.parse(body); // Validates and returns typed data
    // userData is now fully typed as User
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ errors: error.errors }, { status: 400 });
    }
    throw error;
  }
}
```

### Form Validation with Zod
```typescript
import { z } from 'zod';

const ContactFormSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  phone: z.string().regex(/^\+?[\d\s-()]+$/, 'Invalid phone number').optional()
});

type ContactFormData = z.infer<typeof ContactFormSchema>;

// Usage in React component
function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const handleSubmit = (data: ContactFormData) => {
    try {
      const validatedData = ContactFormSchema.parse(data);
      // Submit validated data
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
}
```

### API Response Validation
```typescript
import { z } from 'zod';

const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
  error: z.string().optional(),
  timestamp: z.string().datetime()
});

const UserListResponseSchema = ApiResponseSchema.extend({
  data: z.array(z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().email()
  }))
});

type UserListResponse = z.infer<typeof UserListResponseSchema>;

// Usage in data fetching
async function fetchUsers(): Promise<UserListResponse> {
  const response = await fetch('/api/users');
  const data = await response.json();
  return UserListResponseSchema.parse(data);
}
```

### Component with Props
```typescript
interface UserCardProps {
  user: User;
  onEdit: (userId: string) => void;
  isEditable?: boolean;
}

export const UserCard: React.FC<UserCardProps> = ({ 
  user, 
  onEdit, 
  isEditable = false 
}) => {
  return (
    <div className="user-card">
      <h3>{user.name}</h3>
      {isEditable && (
        <button onClick={() => onEdit(user.id)}>
          Edit
        </button>
      )}
    </div>
  );
};
```

### Custom Hook with Types
```typescript
interface UseUserDataReturn {
  user: User | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useUserData = (userId: string): UseUserDataReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    // Implementation here
  }, [userId]);

  return { user, loading, error, refetch };
};
```

## Error Handling

### Try-Catch Blocks
- Always handle errors explicitly
- Use proper error types
- Log errors for debugging
- Provide user-friendly error messages

### Type Guards
```typescript
function isUser(obj: unknown): obj is User {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'name' in obj &&
    'email' in obj
  );
}
```

## Common Patterns

### Utility Types
```typescript
// Pick specific properties
type UserSummary = Pick<User, 'id' | 'name' | 'email'>;

// Make properties optional
type PartialUser = Partial<User>;

// Make properties required
type RequiredUser = Required<User>;

// Omit properties
type UserWithoutId = Omit<User, 'id'>;
```

### Generic Components
```typescript
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  keyExtractor: (item: T) => string;
}

export function List<T>({ items, renderItem, keyExtractor }: ListProps<T>) {
  return (
    <div>
      {items.map(item => (
        <div key={keyExtractor(item)}>
          {renderItem(item)}
        </div>
      ))}
    </div>
  );
}
```

## ESLint and Prettier

### Recommended Rules
- Use `@typescript-eslint/recommended`
- Enable strict type checking
- Use consistent formatting
- Enforce import ordering

### Configuration
```json
{
  "extends": [
    "next/core-web-vitals",
    "@typescript-eslint/recommended"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/explicit-function-return-type": "off"
  }
}
```
