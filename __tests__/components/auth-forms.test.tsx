/**
 * Authentication Forms Tests
 * Tests for Sign In and Sign Up form rendering, validation, and submission
 *
 * This test suite covers the core functionality of authentication forms:
 * - Sign In form: rendering, form submission, loading states
 * - Sign Up form: rendering, password validation, form submission, loading states
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import SignInPage from '@/app/auth/signin/page';
import SignUpPage from '@/app/auth/signup/page';

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

// Mock NextAuth
jest.mock('next-auth/react', () => ({
  signIn: jest.fn(),
}));

describe('Authentication Forms', () => {
  const mockPush = jest.fn();
  const mockRefresh = jest.fn();
  const mockSearchParams = {
    get: jest.fn(() => null),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      refresh: mockRefresh,
    });
    (useSearchParams as jest.Mock).mockReturnValue(mockSearchParams);
  });

  describe('Sign In Form', () => {
    it('renders email and password fields', () => {
      render(<SignInPage />);

      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    it('calls NextAuth signIn function on form submission', async () => {
      const user = userEvent.setup();
      (signIn as jest.Mock).mockResolvedValue({ error: null });

      render(<SignInPage />);

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(signIn).toHaveBeenCalledWith('credentials', {
          email: 'test@example.com',
          password: 'password123',
          action: 'signin',
          redirect: false,
        });
      });
    });

    it('disables submit button during loading state', async () => {
      const user = userEvent.setup();
      (signIn as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));

      render(<SignInPage />);

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(submitButton).toBeDisabled();
        expect(screen.getByText(/signing in\.\.\./i)).toBeInTheDocument();
      });
    });
  });

  describe('Sign Up Form', () => {
    it('renders email, password, firstName, and lastName fields', () => {
      render(<SignUpPage />);

      expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });

    it('displays validation errors for short password', async () => {
      const user = userEvent.setup();
      render(<SignUpPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const submitButton = screen.getByRole('button', { name: /create account/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'short');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText(/8 characters/i)).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('calls NextAuth signIn function with correct parameters', async () => {
      const user = userEvent.setup();
      (signIn as jest.Mock).mockResolvedValue({ error: null });

      render(<SignUpPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const firstNameInput = screen.getByLabelText(/first name/i);
      const lastNameInput = screen.getByLabelText(/last name/i);
      const submitButton = screen.getByRole('button', { name: /create account/i });

      await user.type(emailInput, 'newuser@example.com');
      await user.type(passwordInput, 'password123');
      await user.type(firstNameInput, 'John');
      await user.type(lastNameInput, 'Doe');
      await user.click(submitButton);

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
    });

    it('disables submit button during loading state', async () => {
      const user = userEvent.setup();
      (signIn as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));

      render(<SignUpPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const submitButton = screen.getByRole('button', { name: /create account/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(submitButton).toBeDisabled();
        expect(screen.getByText(/creating account\.\.\./i)).toBeInTheDocument();
      });
    });
  });
});
