/**
 * AuthPrompt Component Tests
 * Focused tests for authentication prompt CTA links
 */

import { render, screen } from '@testing-library/react';
import { AuthPrompt } from '../AuthPrompt';

describe('AuthPrompt', () => {
  it('renders encouraging message', () => {
    render(<AuthPrompt />);

    expect(screen.getByText(/join fronthub/i)).toBeInTheDocument();
  });

  it('renders Sign In button with correct link', () => {
    render(<AuthPrompt />);

    const signInButton = screen.getByRole('link', { name: /sign in/i });
    expect(signInButton).toBeInTheDocument();
    expect(signInButton).toHaveAttribute('href', '/auth/signin');
  });

  it('renders Sign Up button with correct link', () => {
    render(<AuthPrompt />);

    const signUpButton = screen.getByRole('link', { name: /sign up/i });
    expect(signUpButton).toBeInTheDocument();
    expect(signUpButton).toHaveAttribute('href', '/auth/signup');
  });

  it('renders benefits description', () => {
    render(<AuthPrompt />);

    expect(screen.getByText(/browse amazing presentations/i)).toBeInTheDocument();
  });
});
