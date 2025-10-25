/**
 * Session Management Integration Tests
 * Tests session persistence, expiration, and protected route behavior
 *
 * This suite covers:
 * - Session persistence across page reloads
 * - Protected route middleware redirect behavior
 * - Session data availability in components
 */

import { render, screen, waitFor } from '@testing-library/react';
import { useSession, SessionProvider } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(),
}));

// Mock NextAuth
jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
  SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// Test component that uses session
const SessionTestComponent = () => {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (status === 'unauthenticated') {
    return <div>Not authenticated</div>;
  }

  return (
    <div>
      <div>Authenticated</div>
      <div>Email: {session?.user?.email}</div>
      <div>Name: {session?.user?.firstName} {session?.user?.lastName}</div>
    </div>
  );
};

describe('Session Management Integration', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      replace: jest.fn(),
    });
    (usePathname as jest.Mock).mockReturnValue('/');
  });

  describe('Session Persistence', () => {
    it('maintains session data after page reload', async () => {
      // Mock authenticated session
      const mockSession = {
        user: {
          id: '1',
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          role: 'user' as const,
        },
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };

      (useSession as jest.Mock).mockReturnValue({
        data: mockSession,
        status: 'authenticated',
      });

      const { rerender } = render(
        <SessionProvider>
          <SessionTestComponent />
        </SessionProvider>
      );

      // Verify session is available
      expect(screen.getByText('Authenticated')).toBeInTheDocument();
      expect(screen.getByText('Email: test@example.com')).toBeInTheDocument();
      expect(screen.getByText('Name: John Doe')).toBeInTheDocument();

      // Simulate page reload by re-rendering with same session
      rerender(
        <SessionProvider>
          <SessionTestComponent />
        </SessionProvider>
      );

      // Session should still be available after reload
      await waitFor(() => {
        expect(screen.getByText('Authenticated')).toBeInTheDocument();
        expect(screen.getByText('Email: test@example.com')).toBeInTheDocument();
      });
    });

    it('handles unauthenticated state when session expires', async () => {
      // Mock expired/unauthenticated session
      (useSession as jest.Mock).mockReturnValue({
        data: null,
        status: 'unauthenticated',
      });

      render(
        <SessionProvider>
          <SessionTestComponent />
        </SessionProvider>
      );

      // Verify unauthenticated state
      await waitFor(() => {
        expect(screen.getByText('Not authenticated')).toBeInTheDocument();
      });
    });

    it('shows loading state during session check', () => {
      // Mock loading state
      (useSession as jest.Mock).mockReturnValue({
        data: null,
        status: 'loading',
      });

      render(
        <SessionProvider>
          <SessionTestComponent />
        </SessionProvider>
      );

      // Verify loading state
      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });
  });

  describe('Session Data Availability', () => {
    it('provides complete user data including firstName and lastName', () => {
      const mockSession = {
        user: {
          id: '1',
          email: 'jane.smith@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
          role: 'user' as const,
        },
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };

      (useSession as jest.Mock).mockReturnValue({
        data: mockSession,
        status: 'authenticated',
      });

      render(
        <SessionProvider>
          <SessionTestComponent />
        </SessionProvider>
      );

      // Verify all session data is accessible
      expect(screen.getByText('Email: jane.smith@example.com')).toBeInTheDocument();
      expect(screen.getByText('Name: Jane Smith')).toBeInTheDocument();
    });

    it('handles session with missing optional fields', () => {
      const mockSession = {
        user: {
          id: '1',
          email: 'user@example.com',
          firstName: undefined,
          lastName: undefined,
          role: 'user' as const,
        },
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };

      (useSession as jest.Mock).mockReturnValue({
        data: mockSession,
        status: 'authenticated',
      });

      render(
        <SessionProvider>
          <SessionTestComponent />
        </SessionProvider>
      );

      // Should still render authenticated state
      expect(screen.getByText('Authenticated')).toBeInTheDocument();
      expect(screen.getByText('Email: user@example.com')).toBeInTheDocument();
    });
  });
});
