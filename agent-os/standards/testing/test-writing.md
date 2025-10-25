# Testing Best Practices

## Context

Testing patterns and best practices for Jest and React Testing Library in Agent OS projects.

## Development Guidelines

- **Write Minimal Tests During Development**: Do NOT write tests for every change or intermediate step. Focus on completing the feature implementation first, then add strategic tests only at logical completion points
- **Test Only Core User Flows**: Write tests exclusively for critical paths and primary user workflows. Skip writing tests for non-critical utilities and secondary workflows until if/when you're instructed to do so.
- **Defer Edge Case Testing**: Do NOT test edge cases, error states, or validation logic unless they are business-critical. These can be addressed in dedicated testing phases, not during feature development.
- **Test Behavior, Not Implementation**: Focus tests on what the code does, not how it does it, to reduce brittleness
- **Clear Test Names**: Use descriptive names that explain what's being tested and the expected outcome
- **Mock External Dependencies**: Isolate units by mocking databases, APIs, file systems, and other external services
- **Fast Execution**: Keep unit tests fast (milliseconds) so developers run them frequently during development

## Testing Philosophy

### Testing Pyramid
- **Unit Tests**: Test individual functions and components
- **Integration Tests**: Test component interactions and data flow
- **E2E Tests**: Test complete user workflows
- Focus on testing behavior, not implementation details

### Testing Principles
- Write tests that are easy to understand and maintain
- Test user behavior, not implementation details
- Use descriptive test names
- Keep tests focused and isolated
- Mock external dependencies appropriately

## Jest Configuration

### Setup Files
- Use setupFilesAfterEnv for global test setup
- Configure test environment properly
- Set up mocks and utilities
- Configure coverage thresholds

### Test Structure
- Use describe blocks to group related tests
- Use it/test blocks for individual test cases
- Use beforeEach/afterEach for setup and cleanup
- Use beforeAll/afterAll for expensive operations

## React Testing Library Patterns

### Component Testing
- Test components from user perspective
- Use accessible queries (getByRole, getByLabelText, etc.)
- Test user interactions and events
- Verify component behavior and state changes

### Query Priority
1. **getByRole** - Most accessible, tests what users see
2. **getByLabelText** - For form inputs
3. **getByPlaceholderText** - For inputs without labels
4. **getByText** - For visible text content
5. **getByDisplayValue** - For form inputs with values
6. **getByAltText** - For images
7. **getByTitle** - For elements with title attributes
8. **getByTestId** - Last resort, use data-testid

### User Interactions
- Use userEvent for realistic user interactions
- Test keyboard navigation
- Test form submissions
- Test button clicks and navigation

## Code Examples

### Component Testing
```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UserCard } from '@/components/UserCard';

const mockUser = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  isActive: true
};

describe('UserCard', () => {
  it('renders user information correctly', () => {
    render(<UserCard user={mockUser} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', async () => {
    const user = userEvent.setup();
    const mockOnEdit = jest.fn();
    
    render(<UserCard user={mockUser} onEdit={mockOnEdit} />);
    
    const editButton = screen.getByRole('button', { name: /edit/i });
    await user.click(editButton);
    
    expect(mockOnEdit).toHaveBeenCalledWith('1');
  });
});
```

### Form Testing
```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UserForm } from '@/components/UserForm';

describe('UserForm', () => {
  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    const mockOnSubmit = jest.fn();
    
    render(<UserForm onSubmit={mockOnSubmit} />);
    
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.click(screen.getByRole('button', { name: /submit/i }));
    
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: 'John Doe',
        email: 'john@example.com'
      });
    });
  });

  it('shows validation errors for invalid data', async () => {
    const user = userEvent.setup();
    
    render(<UserForm onSubmit={jest.fn()} />);
    
    await user.click(screen.getByRole('button', { name: /submit/i }));
    
    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
  });
});
```

### Hook Testing
```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { useUserData } from '@/hooks/useUserData';
import { rest } from 'msw';
import { server } from '@/mocks/server';

describe('useUserData', () => {
  it('fetches user data successfully', async () => {
    const { result } = renderHook(() => useUserData('1'));
    
    expect(result.current.loading).toBe(true);
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.user).toEqual({
      id: '1',
      name: 'John Doe',
      email: 'john@example.com'
    });
  });
});
```

## Mocking Strategies

### API Mocking with MSW
```typescript
// mocks/handlers.ts
import { rest } from 'msw';

export const handlers = [
  rest.get('/api/users', (req, res, ctx) => {
    return res(
      ctx.json([
        { id: '1', name: 'John Doe', email: 'john@example.com' }
      ])
    );
  }),
  
  rest.post('/api/users', (req, res, ctx) => {
    return res(
      ctx.status(201),
      ctx.json({ id: '3', name: 'New User', email: 'new@example.com' })
    );
  })
];
```

### Component Mocking
```typescript
jest.mock('@/components/UserCard', () => ({
  UserCard: ({ user }: { user: any }) => (
    <div data-testid="user-card">{user.name}</div>
  )
}));
```

## Test Utilities

### Custom Render Function
```typescript
import { render, RenderOptions } from '@testing-library/react';
import { ThemeProvider } from '@/contexts/ThemeContext';

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider>
      {children}
    </ThemeProvider>
  );
};

export const customRender = (
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
```

### Test Data Factories
```typescript
export const createMockUser = (overrides = {}) => ({
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  isActive: true,
  ...overrides
});
```

## Coverage and Quality

### Coverage Thresholds
- Aim for 80%+ code coverage
- Focus on critical business logic
- Don't test implementation details
- Use coverage to find untested code paths

### Test Quality
- Write tests that are easy to understand
- Use descriptive test names
- Keep tests focused and isolated
- Avoid testing implementation details
- Test edge cases and error scenarios when critical

## Best Practices Summary

### Test Organization
- Group related tests together
- Use descriptive test names
- Keep tests focused and isolated
- Use proper setup and teardown

### Test Maintenance
- Update tests when requirements change
- Remove obsolete tests
- Refactor tests for better maintainability
- Document complex test scenarios

### Test Data
- Use realistic test data
- Create reusable test data factories
- Avoid hardcoded values
- Use consistent naming conventions
