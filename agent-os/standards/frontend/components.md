# React/Next.js Component Best Practices

## Context

React and Next.js specific component patterns for Agent OS projects.

**Related Standards:**
- See `global/ui-design.md` for comprehensive UI/UX guidelines, shadcn/ui usage, and design system principles
- See `frontend/accessibility.md` for accessibility requirements
- See `frontend/css.md` for Tailwind CSS formatting standards

## Component Architecture

### Component Structure
- Use functional components exclusively
- Keep components focused on single responsibility
- Extract complex logic into custom hooks
- Use composition over inheritance
- Prefer controlled components over uncontrolled

### File Organization
- One component per file
- Use PascalCase for component files (e.g., `UserProfile.tsx`)
- Co-locate related files (styles, tests, types)
- Use barrel exports for clean imports

### Component Naming
- Use descriptive, action-oriented names
- Avoid generic names like `Button`, `Card` - be specific
- Use consistent naming patterns (e.g., `UserCard`, `ProductCard`)

## Component Best Practices

- **Single Responsibility**: Each component should have one clear purpose and do it well
- **Reusability**: Design components to be reused across different contexts with configurable props
- **Composability**: Build complex UIs by combining smaller, simpler components rather than monolithic structures
- **Clear Interface**: Define explicit, well-documented props with sensible defaults for ease of use
- **Encapsulation**: Keep internal implementation details private and expose only necessary APIs
- **Consistent Naming**: Use clear, descriptive names that indicate the component's purpose and follow team conventions
- **State Management**: Keep state as local as possible; lift it up only when needed by multiple components
- **Minimal Props**: Keep the number of props manageable; if a component needs many props, consider composition or splitting it
- **Documentation**: Document component usage, props, and provide examples for easier adoption by team members

## React Patterns

### Hooks Usage
- Use hooks at the top level of components
- Extract custom hooks for reusable logic
- Use proper dependency arrays
- Avoid unnecessary re-renders with useMemo and useCallback

### State Management
- Use useState for local component state
- Use useReducer for complex state logic
- Lift state up when sharing between components
- Consider context for deeply nested state

### Event Handling
- Use descriptive event handler names
- Extract complex event logic to separate functions
- Use proper TypeScript typing for events
- Avoid inline arrow functions in JSX when possible

## Next.js Specific Patterns

### App Router Structure
- Use the new App Router (app directory)
- Organize routes with folder-based routing
- Use layout.tsx for shared layouts
- Use page.tsx for route components
- Use loading.tsx for loading states
- Use error.tsx for error boundaries

### Server Components vs Client Components
- Use Server Components by default
- Add 'use client' directive only when necessary
- Keep client components small and focused
- Pass data from Server to Client Components via props

### Data Fetching
- Use async/await in Server Components
- Use SWR or React Query for Client Components
- Implement proper loading and error states
- Use Suspense boundaries for better UX

### SEO and Metadata
- Use generateMetadata for dynamic metadata
- Implement proper Open Graph tags
- Use structured data when appropriate
- Optimize images with next/image

## Code Examples

### Server Component
```typescript
// app/users/page.tsx
import { UserCard } from '@/components/UserCard';
import { getUsers } from '@/lib/api/users';

export default async function UsersPage() {
  const users = await getUsers();
  
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Users</h1>
      <div className="grid grid-cols-1
                      md:grid-cols-2
                      lg:grid-cols-3 gap-4">
        {users.map(user => (
          <UserCard key={user.id} user={user} />
        ))}
      </div>
    </div>
  );
}
```

### Client Component with Hooks
```typescript
'use client';

import { useState, useEffect } from 'react';
import { useSWR } from 'swr';

interface UserProfileProps {
  userId: string;
}

export function UserProfile({ userId }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { data: user, error, mutate } = useSWR(`/api/users/${userId}`);
  
  if (error) return <div>Error loading user</div>;
  if (!user) return <div>Loading...</div>;
  
  return (
    <div className="user-profile">
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      {isEditing ? (
        <EditForm user={user} onSave={() => setIsEditing(false)} />
      ) : (
        <button onClick={() => setIsEditing(true)}>
          Edit Profile
        </button>
      )}
    </div>
  );
}
```

### Custom Hook
```typescript
// hooks/useUserData.ts
import { useState, useEffect } from 'react';
import { User } from '@/types/user';

interface UseUserDataReturn {
  user: User | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useUserData(userId: string): UseUserDataReturn {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const fetchUser = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/users/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch user');
      const userData = await response.json();
      setUser(userData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchUser();
  }, [userId]);
  
  return { user, loading, error, refetch: fetchUser };
}
```

### Layout Component
```typescript
// app/layout.tsx
import { Inter } from 'next/font/google';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'My App',
  description: 'A Next.js application',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
```

## Form Handling

### React Hook Form with Zod
- Use React Hook Form for form management
- Use Zod for schema validation (preferred over Yup)
- Implement client-side validation with Zod schemas
- Provide clear error messages from Zod validation
- Validate on submit and blur

### Form Patterns
- Use controlled components with Zod validation
- Implement field-level and form-level validation
- Handle async validation when needed
- Use Zod transforms for data normalization

### Form Example
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const UserFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  age: z.number().min(18, 'Must be at least 18 years old').optional(),
});

type UserFormData = z.infer<typeof UserFormSchema>;

export function UserForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<UserFormData>({
    resolver: zodResolver(UserFormSchema),
  });

  const onSubmit = async (data: UserFormData) => {
    try {
      await createUser(data);
    } catch (error) {
      console.error('Failed to create user:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label htmlFor="name">Name</label>
        <input
          {...register('name')}
          type="text"
          id="name"
        />
        {errors.name && <span>{errors.name.message}</span>}
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input
          {...register('email')}
          type="email"
          id="email"
        />
        {errors.email && <span>{errors.email.message}</span>}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating...' : 'Create User'}
      </button>
    </form>
  );
}
```

## Performance Optimization

### Code Splitting
- Use dynamic imports for large components
- Implement route-based code splitting
- Lazy load non-critical components

### Image Optimization
- Use next/image for all images
- Provide proper alt text
- Use appropriate sizes and formats
- Implement lazy loading

### Bundle Optimization
- Analyze bundle size regularly
- Remove unused dependencies
- Use tree shaking effectively
- Implement proper caching strategies

## Error Handling

### Error Boundaries
- Implement error boundaries for error recovery
- Provide fallback UI for errors
- Log errors for debugging
- Handle errors gracefully

### Loading States
- Show loading indicators
- Use Suspense boundaries
- Implement skeleton screens
- Handle empty states

## Testing Considerations

### Component Testing
- Test component behavior
- Mock external dependencies
- Test user interactions
- Verify accessibility

See `testing/test-writing.md` for detailed testing guidelines.

