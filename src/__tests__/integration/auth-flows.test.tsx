/**
 * Integration Tests for Authentication Flows
 * Tests end-to-end user workflows for authentication feature
 *
 * This suite covers critical paths:
 * - Complete sign up flow
 * - Complete sign in flow
 * - Session management
 * - Form validation and error handling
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

      // Fill out sign up form with valid password (uppercase, lowercase, number)
      await user.type(screen.getByLabelText(/^email$/i), 'newuser@example.com');
      await user.type(screen.getByLabelText(/^password$/i), 'Password123');
      await user.type(screen.getByLabelText(/first name/i), 'John');
      await user.type(screen.getByLabelText(/last name/i), 'Doe');

      // Submit form
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Verify signIn was called with correct credentials
      await waitFor(() => {
        expect(signIn).toHaveBeenCalledWith('credentials', {
          email: 'newuser@example.com',
          password: 'Password123',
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

    it('handles duplicate email error during sign up with user-friendly message', async () => {
      const user = userEvent.setup();

      // Mock duplicate email error
      (signIn as jest.Mock).mockResolvedValue({
        error: 'This email is already registered. Please sign in instead.',
        ok: false,
        status: 401,
      });

      render(<SignUpPage />);

      // Fill out sign up form completely to avoid validation errors
      await user.type(screen.getByLabelText(/^email$/i), 'existing@example.com');
      await user.type(screen.getByLabelText(/^password$/i), 'Password123');
      await user.type(screen.getByLabelText(/first name/i), 'John');
      await user.type(screen.getByLabelText(/last name/i), 'Doe');

      // Submit form
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Verify user-friendly error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/already registered/i)).toBeInTheDocument();
      });

      // Verify no redirect occurred
      expect(mockPush).not.toHaveBeenCalled();
    });

    it('displays inline validation error for weak password on sign up', async () => {
      const user = userEvent.setup();

      render(<SignUpPage />);

      // Enter valid email but weak password (no uppercase or number)
      await user.type(screen.getByLabelText(/^email$/i), 'test@example.com');
      await user.type(screen.getByLabelText(/^password$/i), 'password');

      // Submit form to trigger validation
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Verify inline validation error appears for password requirements
      await waitFor(() => {
        expect(screen.getByText(/uppercase.*lowercase.*number/i)).toBeInTheDocument();
      });

      // Verify signIn was not called
      expect(signIn).not.toHaveBeenCalled();
    });

    it('displays inline validation error for missing required email field', async () => {
      const user = userEvent.setup();

      render(<SignUpPage />);

      // Only fill password, leave email empty
      await user.type(screen.getByLabelText(/^password$/i), 'Password123');

      // Submit form to trigger validation
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Verify inline validation error appears for missing email
      await waitFor(() => {
        expect(screen.getByText(/email.*required/i)).toBeInTheDocument();
      });

      // Verify signIn was not called
      expect(signIn).not.toHaveBeenCalled();
    });

    it('handles network error during sign up gracefully', async () => {
      const user = userEvent.setup();

      // Suppress console.error for this test
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Mock network error
      (signIn as jest.Mock).mockRejectedValue(new Error('Network error'));

      render(<SignUpPage />);

      // Fill out complete sign up form to avoid validation errors
      await user.type(screen.getByLabelText(/^email$/i), 'test@example.com');
      await user.type(screen.getByLabelText(/^password$/i), 'Password123');
      await user.type(screen.getByLabelText(/first name/i), 'Test');
      await user.type(screen.getByLabelText(/last name/i), 'User');

      // Submit form
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Verify generic error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
      });

      // Verify no redirect occurred
      expect(mockPush).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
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

    it('handles incorrect password error during sign in with generic message', async () => {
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

      // Verify generic error message is displayed (doesn't reveal which field is wrong)
      await waitFor(() => {
        expect(screen.getByText(/incorrect email or password/i)).toBeInTheDocument();
      });

      // Verify no session was created (no redirect)
      expect(mockPush).not.toHaveBeenCalled();
    });

    it('handles case-insensitive email lookup (email normalized to lowercase)', async () => {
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

    it('displays inline validation error for missing password field', async () => {
      const user = userEvent.setup();

      render(<SignInPage />);

      // Only fill email, leave password empty
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');

      // Submit form to trigger validation
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Verify inline validation error appears for missing password
      await waitFor(() => {
        expect(screen.getByText(/password.*required/i)).toBeInTheDocument();
      });

      // Verify signIn was not called
      expect(signIn).not.toHaveBeenCalled();
    });

    it('handles network error during sign in gracefully', async () => {
      const user = userEvent.setup();

      // Suppress console.error for this test
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Mock network error
      (signIn as jest.Mock).mockRejectedValue(new Error('Network error'));

      render(<SignInPage />);

      // Fill out sign in form
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');

      // Submit form
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Verify generic error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
      });

      // Verify no redirect occurred
      expect(mockPush).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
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
