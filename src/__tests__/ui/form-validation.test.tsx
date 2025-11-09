/**
 * UI Tests for Form Validation & User Feedback (Feature #12, Task Group 2)
 * Tests critical form validation behaviors across auth and content submission forms
 * Limited to 8 focused tests per task requirements
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import SignInPage from '@/app/auth/signin/page';
import SignUpPage from '@/app/auth/signup/page';
import SubmitPage from '@/app/submit/page';

// Mock NextAuth
jest.mock('next-auth/react');
const mockSignIn = signIn as jest.MockedFunction<typeof signIn>;

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

// Mock global fetch for TagAutocomplete component
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ success: true, data: [] }),
  })
) as jest.Mock;

const mockPush = jest.fn();
const mockRefresh = jest.fn();
const mockGet = jest.fn();

describe('Form Validation - Inline Error Messages', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      refresh: mockRefresh,
    });
    (useSearchParams as jest.Mock).mockReturnValue({
      get: mockGet,
    });

    // Reset fetch mock to default behavior
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, data: [] }),
    });
  });

  /**
   * Test 1: Sign-in form displays inline error for required fields on submit
   */
  it('should display inline errors for required fields on sign-in form', async () => {
    const user = userEvent.setup();
    render(<SignInPage />);

    // Submit empty form to trigger validation
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitButton);

    // Verify inline error messages appear for required fields
    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    });

    // Verify signIn was NOT called (form validation prevented submission)
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  /**
   * Test 2: Sign-up form displays inline error for weak password
   */
  it('should display inline error for weak password on sign-up form', async () => {
    const user = userEvent.setup();
    render(<SignUpPage />);

    // Enter email
    const emailInput = screen.getByLabelText(/email/i);
    await user.type(emailInput, 'test@example.com');

    // Enter weak password (less than 8 characters)
    const passwordInput = screen.getByLabelText(/^password$/i);
    await user.type(passwordInput, 'weak');

    // Submit form to trigger validation
    const submitButton = screen.getByRole('button', { name: /create account/i });
    await user.click(submitButton);

    // Verify inline error message appears for password requirements
    await waitFor(() => {
      expect(
        screen.getByText(/password must be at least 8 characters long/i)
      ).toBeInTheDocument();
    });
  });

  /**
   * Test 3: Validation errors clear when user corrects input and resubmits
   */
  it('should clear error when user corrects invalid input', async () => {
    const user = userEvent.setup();

    // Mock successful signIn
    mockSignIn.mockResolvedValue({
      error: null,
      ok: true,
      status: 200,
      url: null,
    });

    render(<SignInPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);

    // Submit empty form to trigger errors
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitButton);

    // Wait for errors to appear
    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    });

    // Enter valid email and password
    await user.type(emailInput, 'valid@example.com');
    await user.type(passwordInput, 'ValidPass123');

    // Submit again
    await user.click(submitButton);

    // Errors should clear when input is corrected
    await waitFor(() => {
      expect(screen.queryByText(/email is required/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/password is required/i)).not.toBeInTheDocument();
    });

    // Verify signIn was called with correct data
    expect(mockSignIn).toHaveBeenCalledWith(
      'credentials',
      expect.objectContaining({
        email: 'valid@example.com',
        password: 'ValidPass123',
      })
    );
  });

  /**
   * Test 4: Duplicate email error displays on sign-up form
   */
  it('should display duplicate email error on sign-up form', async () => {
    const user = userEvent.setup();

    // Mock signIn to return duplicate email error
    mockSignIn.mockResolvedValue({
      error: 'EmailExists: This email is already registered',
      ok: false,
      status: 400,
      url: null,
    });

    render(<SignUpPage />);

    // Fill form with valid data (including firstName and lastName to avoid validation errors)
    await user.type(screen.getByLabelText(/email/i), 'existing@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'ValidPass123');
    await user.type(screen.getByLabelText(/first name/i), 'John');
    await user.type(screen.getByLabelText(/last name/i), 'Doe');

    // Submit form
    const submitButton = screen.getByRole('button', { name: /create account/i });
    await user.click(submitButton);

    // Verify duplicate email error displays
    await waitFor(() => {
      expect(
        screen.getByText(/this email is already registered/i)
      ).toBeInTheDocument();
    });
  });

  /**
   * Test 5: File upload validation displays when neither file nor URL provided
   */
  it('should display validation error when neither file nor URL provided', async () => {
    const user = userEvent.setup();
    render(<SubmitPage />);

    // Submit form without file or URL (but with title to pass other validation)
    await user.type(screen.getByLabelText(/title/i), 'Test Title');

    const submitButton = screen.getByRole('button', { name: /submit content/i });
    await user.click(submitButton);

    // Verify validation error appears for missing file or URL
    await waitFor(() => {
      expect(
        screen.getByText(/please provide either a file upload or an external url/i)
      ).toBeInTheDocument();
    });
  });

  /**
   * Test 6: Form submission is prevented when validation fails
   */
  it('should prevent form submission when validation fails', async () => {
    const user = userEvent.setup();
    render(<SignInPage />);

    // Leave email and password empty
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitButton);

    // Verify signIn was NOT called (form validation prevented submission)
    expect(mockSignIn).not.toHaveBeenCalled();

    // Verify validation errors appear
    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    });
  });

  /**
   * Test 7: Error messages have proper ARIA attributes for accessibility
   */
  it('should link error messages to form fields with aria-describedby', async () => {
    const user = userEvent.setup();
    render(<SignInPage />);

    // Submit empty form to trigger validation errors
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitButton);

    // Wait for errors to appear
    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    });

    // Get email input
    const emailInput = screen.getByLabelText(/email/i);

    // Verify aria-describedby attribute links to error message
    const ariaDescribedBy = emailInput.getAttribute('aria-describedby');
    expect(ariaDescribedBy).toBeTruthy();
    expect(ariaDescribedBy).toContain('form-item-message');

    // Verify aria-invalid is set to true when there's an error
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
  });

  /**
   * Test 8: Network error displays user-friendly message on sign-in
   */
  it('should display network error message when sign-in fails', async () => {
    const user = userEvent.setup();

    // Mock signIn to simulate authentication error
    mockSignIn.mockResolvedValue({
      error: 'CredentialsSignin',
      ok: false,
      status: 401,
      url: null,
    });

    render(<SignInPage />);

    // Fill form with valid data
    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'ValidPass123');

    // Submit form
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitButton);

    // Verify user-friendly error message displays
    await waitFor(() => {
      expect(
        screen.getByText(/incorrect email or password/i)
      ).toBeInTheDocument();
    });

    // Verify error has proper ARIA attributes
    const errorAlert = screen.getByRole('alert');
    expect(errorAlert).toHaveAttribute('aria-live', 'polite');
  });
});
