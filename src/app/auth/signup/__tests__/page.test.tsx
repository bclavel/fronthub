/**
 * Sign Up Form Component Tests
 * Tests rendering, validation, and form submission behavior for user registration
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn } from 'next-auth/react';
import SignUpPage from '@/app/auth/signup/page';

// Mock NextAuth signIn function
jest.mock('next-auth/react', () => ({
  signIn: jest.fn(),
}));

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
}));

describe('Sign Up Form', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Test 1: Sign Up form renders all required fields
   */
  it('should render email, password, firstName, and lastName fields', () => {
    render(<SignUpPage />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
  });

  /**
   * Test 2: Form validation shows errors for invalid email
   */
  it('should show validation error for invalid email', async () => {
    const user = userEvent.setup();
    render(<SignUpPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /create account/i });

    await user.type(emailInput, 'invalid-email');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    });
  });

  /**
   * Test 3: Form validation shows errors for short password
   */
  it('should show validation error for password less than 8 characters', async () => {
    const user = userEvent.setup();
    render(<SignUpPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /create account/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'short');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
    });
  });

  /**
   * Test 4: Form submission calls NextAuth signIn with signup action
   */
  it('should call signIn with correct parameters including firstName and lastName', async () => {
    const user = userEvent.setup();
    (signIn as jest.Mock).mockResolvedValue({ ok: true });

    render(<SignUpPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const firstNameInput = screen.getByLabelText(/first name/i);
    const lastNameInput = screen.getByLabelText(/last name/i);
    const submitButton = screen.getByRole('button', { name: /create account/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.type(firstNameInput, 'John');
    await user.type(lastNameInput, 'Doe');
    await user.click(submitButton);

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith('credentials', {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        action: 'signup',
        redirect: false,
      });
    });
  });

  /**
   * Test 5: Loading state disables submit button during form submission
   */
  it('should disable submit button during form submission', async () => {
    const user = userEvent.setup();
    (signIn as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 100))
    );

    render(<SignUpPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /create account/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    // Button should be disabled immediately after click
    expect(submitButton).toBeDisabled();
  });

  /**
   * Test 6: Displays error message for duplicate email
   */
  it('should display error message when email already exists', async () => {
    const user = userEvent.setup();
    (signIn as jest.Mock).mockResolvedValue({
      ok: false,
      error: 'EmailExists',
    });

    render(<SignUpPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /create account/i });

    await user.type(emailInput, 'existing@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/this email is already registered/i)).toBeInTheDocument();
    });
  });

  /**
   * Test 7: Form works without optional firstName and lastName
   */
  it('should submit form successfully without firstName and lastName', async () => {
    const user = userEvent.setup();
    (signIn as jest.Mock).mockResolvedValue({ ok: true });

    render(<SignUpPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /create account/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith('credentials', {
        email: 'test@example.com',
        password: 'password123',
        firstName: '',
        lastName: '',
        action: 'signup',
        redirect: false,
      });
    });
  });
});
