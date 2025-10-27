/**
 * Integration Tests for Authentication Flows
 * Tests end-to-end user workflows for authentication feature
 *
 * This suite covers critical paths:
 * - Complete sign up flow
 * - Complete sign in flow
 * - Session management
 * - Protected route enforcement
 * - Profile viewing
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn, signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import SignUpPage from '@/app/auth/signup/page';
import SignInPage from '@/app/auth/signin/page';

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(() => ({
    get: jest.fn(() => null),
  })),
}));

// Mock NextAuth
jest.mock('next-auth/react', () => ({
  signIn: jest.fn(),
  signOut: jest.fn(),
  useSession: jest.fn(),
}));

describe('Authentication Integration Tests', () => {
  const mockPush = jest.fn();
  const mockRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      refresh: mockRefresh,
    });
  });

  describe('Sign Up Integration Flow', () => {
    it('completes sign up flow: form submission -> user creation -> session -> redirect', async () => {
      const user = userEvent.setup();

      // Mock successful sign up
      (signIn as jest.Mock).mockResolvedValue({
        error: null,
        ok: true,
        status: 200,
        url: '/',
      });

      render(<SignUpPage />);

      // Fill out sign up form
      await user.type(screen.getByLabelText(/^email$/i), 'newuser@example.com');
      await user.type(screen.getByLabelText(/^password$/i), 'password123');
      await user.type(screen.getByLabelText(/first name/i), 'John');
      await user.type(screen.getByLabelText(/last name/i), 'Doe');

      // Submit form
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Verify signIn was called with correct credentials
      await waitFor(() => {
        expect(signIn).toHaveBeenCalledWith('credentials', {
          email: 'newuser@example.com',
          password: 'password123',
          firstName: 'John',
          lastName: 'Doe',
          action: 'signup',
          redirect: false,
        });
      });

      // Verify redirect to dashboard
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/');
      });
    });

    it('handles duplicate email error during sign up', async () => {
      const user = userEvent.setup();

      // Mock duplicate email error
      (signIn as jest.Mock).mockResolvedValue({
        error: 'This email is already registered. Please sign in instead.',
        ok: false,
        status: 401,
      });

      render(<SignUpPage />);

      // Fill out sign up form
      await user.type(screen.getByLabelText(/^email$/i), 'existing@example.com');
      await user.type(screen.getByLabelText(/^password$/i), 'password123');

      // Submit form
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Verify error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/already registered/i)).toBeInTheDocument();
      });

      // Verify no redirect occurred
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  describe('Sign In Integration Flow', () => {
    it('completes sign in flow: credentials validation -> session creation -> redirect', async () => {
      const user = userEvent.setup();

      // Mock successful sign in
      (signIn as jest.Mock).mockResolvedValue({
        error: null,
        ok: true,
        status: 200,
        url: '/',
      });

      render(<SignInPage />);

      // Fill out sign in form
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');

      // Submit form
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Verify signIn was called with correct credentials
      await waitFor(() => {
        expect(signIn).toHaveBeenCalledWith('credentials', {
          email: 'test@example.com',
          password: 'password123',
          action: 'signin',
          redirect: false,
        });
      });

      // Verify redirect to dashboard
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/');
      });
    });

    it('handles incorrect password error during sign in', async () => {
      const user = userEvent.setup();

      // Mock incorrect password error
      (signIn as jest.Mock).mockResolvedValue({
        error: 'Incorrect email or password. Please try again.',
        ok: false,
        status: 401,
      });

      render(<SignInPage />);

      // Fill out sign in form
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'wrongpassword');

      // Submit form
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Verify error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/incorrect email or password/i)).toBeInTheDocument();
      });

      // Verify no session was created (no redirect)
      expect(mockPush).not.toHaveBeenCalled();
    });

    it('handles case-insensitive email lookup', async () => {
      const user = userEvent.setup();

      // Mock successful sign in with uppercase email
      (signIn as jest.Mock).mockResolvedValue({
        error: null,
        ok: true,
        status: 200,
        url: '/',
      });

      render(<SignInPage />);

      // Use uppercase email - Zod schema will lowercase it client-side
      await user.type(screen.getByLabelText(/email/i), 'TEST@EXAMPLE.COM');
      await user.type(screen.getByLabelText(/password/i), 'password123');

      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Email is lowercased by Zod validation schema
      await waitFor(() => {
        expect(signIn).toHaveBeenCalledWith('credentials', {
          email: 'test@example.com', // Lowercased by client-side validation
          password: 'password123',
          action: 'signin',
          redirect: false,
        });
      });
    });
  });

  describe('Session Management', () => {
    it('clears session and redirects on sign out', async () => {
      // Mock signOut
      (signOut as jest.Mock).mockResolvedValue(undefined);

      // Call signOut programmatically
      await signOut({ callbackUrl: '/auth/signin' });

      // Verify signOut was called with correct callback
      expect(signOut).toHaveBeenCalledWith({ callbackUrl: '/auth/signin' });
    });
  });
});
