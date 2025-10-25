# Coding Style Best Practices

## Context

Global code style rules for Agent OS projects using Next.js, TypeScript, and MongoDB.

## General Formatting

### Indentation
- Use 2 spaces for indentation (no tabs)
- Maintain consistent indentation throughout files
- Align nested structures for readability

### Naming Conventions

Since this is a TypeScript/Next.js project, we use JavaScript/TypeScript naming conventions:

- **Variables and Functions**: Use camelCase (e.g., `userProfile`, `calculateTotal`, `fetchUserData`)
- **React Components**: Use PascalCase (e.g., `UserProfile`, `PaymentForm`, `ProductCard`)
- **Classes and Interfaces**: Use PascalCase (e.g., `UserService`, `PaymentProcessor`, `IUser`)
- **Types and Type Aliases**: Use PascalCase (e.g., `UserData`, `ApiResponse`)
- **Constants**: Use UPPER_SNAKE_CASE (e.g., `MAX_RETRY_COUNT`, `API_BASE_URL`, `DEFAULT_TIMEOUT`)
- **Private Class Members**: Prefix with underscore (e.g., `_privateMethod`, `_internalState`)
- **Generic Types**: Use single uppercase letters or descriptive PascalCase (e.g., `T`, `K`, `V` or `TData`, `TError`)
- **File Names**: 
  - Components: PascalCase (e.g., `UserCard.tsx`, `LoginForm.tsx`)
  - Utilities: camelCase (e.g., `formatDate.ts`, `apiHelpers.ts`)
  - Types: PascalCase or camelCase (e.g., `User.types.ts`, `api.types.ts`)
- **MongoDB/Mongoose Fields**: Use camelCase (e.g., `firstName`, `createdAt`, `isActive`)
- **API Endpoints**: Use kebab-case (e.g., `/api/user-profile`, `/api/payment-history`)
- **CSS Classes (Tailwind)**: Use lowercase with hyphens (e.g., `user-card`, `btn-primary`)
- **Environment Variables**: Use UPPER_SNAKE_CASE (e.g., `MONGODB_URI`, `NEXTAUTH_SECRET`)

### String Formatting
- Use single quotes for strings: `'Hello World'`
- Use template literals for string interpolation: `` `Hello ${name}` ``
- Use template literals for multi-line strings
- Avoid string concatenation with `+` when template literals are clearer

### Code Comments
- Add brief comments above non-obvious business logic
- Document complex algorithms or calculations
- Explain the "why" behind implementation choices, not the "what"
- Never remove existing comments unless removing the associated code
- Update comments when modifying code to maintain accuracy
- Keep comments concise and relevant
- Use JSDoc comments for functions, classes, and complex types

### JSDoc Comments for TypeScript

```typescript
/**
 * Fetches user data from the API
 * @param userId - The unique identifier for the user
 * @returns Promise resolving to user data
 * @throws {ApiError} When the user is not found or API fails
 */
async function fetchUserData(userId: string): Promise<User> {
  // Implementation
}
```

## Best Practices

### Code Organization
- **Consistent Naming Conventions**: Follow the naming conventions above across the entire codebase
- **Automated Formatting**: Use Prettier and ESLint to maintain consistent code style
- **Meaningful Names**: Choose descriptive names that reveal intent; avoid abbreviations except for well-known ones (e.g., `id`, `url`, `api`)
- **Small, Focused Functions**: Keep functions small and focused on a single task for better readability and testability
- **Consistent Indentation**: Use 2 spaces for indentation and configure your editor/linter to enforce it
- **Remove Dead Code**: Delete unused code, commented-out blocks, and imports rather than leaving them as clutter
- **File Structure**: Keep files focused on a single responsibility (max ~300 lines, ideally < 200)

### Code Quality
- **DRY Principle**: Avoid duplication by extracting common logic into reusable functions or modules
- **Keep It Simple**: Implement code in the fewest lines possible without sacrificing clarity
- **Avoid Over-Engineering**: Choose straightforward approaches over clever ones
- **Optimize for Readability**: Prioritize code clarity over micro-optimizations
- **Type Safety**: Use TypeScript's strict mode and avoid `any` types
- **Validation**: Use Zod for runtime validation and type inference
- **Error Handling**: Always handle errors explicitly with proper types

### Backwards Compatibility
- **Backward compatibility only when required**: Unless specifically instructed otherwise, assume you do not need to write additional code logic to handle backward compatibility

## TypeScript-Specific Guidelines

### Type Safety
```typescript
// ✅ Good: Explicit types
function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ❌ Bad: Using any
function calculateTotal(items: any): any {
  return items.reduce((sum: any, item: any) => sum + item.price, 0);
}
```

### Prefer Interfaces for Object Shapes
```typescript
// ✅ Good: Interface for object shapes
interface User {
  id: string;
  name: string;
  email: string;
}

// ✅ Good: Type alias for unions/primitives
type UserRole = 'user' | 'admin' | 'moderator';
type ID = string | number;
```

### Use Zod for Runtime Validation
```typescript
import { z } from 'zod';

// Define schema and infer type
const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2),
  email: z.string().email()
});

type User = z.infer<typeof UserSchema>;
```

## Next.js-Specific Guidelines

### Component Structure
```typescript
// ✅ Good: Clear component structure
interface UserCardProps {
  user: User;
  onEdit?: (id: string) => void;
}

export function UserCard({ user, onEdit }: UserCardProps) {
  return (
    <div className="user-card">
      <h3>{user.name}</h3>
      {onEdit && <button onClick={() => onEdit(user.id)}>Edit</button>}
    </div>
  );
}
```

### File Organization
```
components/
  UserCard/
    UserCard.tsx          # Component
    UserCard.test.tsx     # Tests
    index.ts              # Barrel export
  
lib/
  utils/
    formatDate.ts
    apiHelpers.ts
  
types/
  user.types.ts
  api.types.ts
```

## Code Formatting Examples

### Function Formatting
```typescript
// ✅ Good: Clear, readable function
async function createUser(userData: CreateUserData): Promise<User> {
  const validatedData = UserSchema.parse(userData);
  const user = new User(validatedData);
  await user.save();
  return user;
}

// ❌ Bad: Too compact, hard to read
async function createUser(d: any) {
  return await new User(UserSchema.parse(d)).save();
}
```

### Object Formatting
```typescript
// ✅ Good: Multi-line for clarity
const user = {
  id: '123',
  name: 'John Doe',
  email: 'john@example.com',
  role: 'user',
  preferences: {
    theme: 'dark',
    notifications: true
  }
};

// ✅ Also good: Single line for simple objects
const point = { x: 10, y: 20 };
```

### Conditional Formatting
```typescript
// ✅ Good: Clear conditions
if (user.isActive && user.role === 'admin') {
  await grantAdminAccess(user);
} else if (user.isActive) {
  await grantUserAccess(user);
} else {
  throw new Error('User is not active');
}

// ✅ Good: Early returns for simplicity
if (!user.isActive) {
  throw new Error('User is not active');
}

if (user.role !== 'admin') {
  throw new AuthorizationError('Admin access required');
}

await grantAdminAccess(user);
```

## Import Organization

### Import Order
```typescript
// 1. External dependencies
import { useState, useEffect } from 'react';
import { z } from 'zod';
import mongoose from 'mongoose';

// 2. Internal absolute imports (@/ aliases)
import { Button } from '@/components/ui/Button';
import { User } from '@/models/User';
import { formatDate } from '@/lib/utils/formatDate';

// 3. Relative imports
import { UserCard } from './UserCard';
import type { UserCardProps } from './UserCard.types';
```

### Named vs Default Exports
```typescript
// ✅ Prefer named exports for better refactoring
export function UserCard() { }
export class UserService { }
export const API_BASE_URL = 'https://api.example.com';

// ✅ Default export for Next.js pages and single-purpose modules
export default function HomePage() { }
```

## ESLint and Prettier Configuration

### Recommended ESLint Rules
```json
{
  "extends": [
    "next/core-web-vitals",
    "@typescript-eslint/recommended"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/consistent-type-imports": "warn",
    "no-console": ["warn", { "allow": ["warn", "error"] }],
    "prefer-const": "error",
    "no-var": "error"
  }
}
```

### Recommended Prettier Configuration
```json
{
  "useTabs": false,
  "tabWidth": 2,
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 100,
  "arrowParens": "avoid"
}
```

## Technology-Specific Guidelines

For detailed technology-specific guidelines, refer to:

### Frontend
- **TypeScript**: See `frontend/typescript.md` for TypeScript patterns, Zod validation
- **Components**: See `frontend/components.md` for React/Next.js component patterns
- **CSS**: See `frontend/css.md` for Tailwind CSS multi-line formatting
- **Accessibility**: See `frontend/accessibility.md` for HTML structure and a11y

### Backend
- **Models**: See `backend/models.md` for general database model guidelines
- **Mongoose**: See `backend/mongoose.md` for MongoDB/Mongoose specific patterns
- **API**: See `backend/api.md` for Next.js API routes and REST conventions
- **Queries**: See `backend/queries.md` for database query optimization

### Testing
- **Testing**: See `testing/test-writing.md` for Jest and React Testing Library patterns

### Global
- **Error Handling**: See `global/error-handling.md` for error handling with Zod, Mongoose, and Next.js
- **Validation**: See `global/validation.md` for validation strategies
- **Conventions**: See `global/conventions.md` for general development practices

