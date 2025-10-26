/**
 * HeroSection Component Tests
 * Focused tests for hero section rendering and authentication-based CTAs
 */

import { render, screen } from '@testing-library/react';
import { HeroSection } from '../HeroSection';

describe('HeroSection', () => {
  it('renders headline and description', () => {
    render(<HeroSection isAuthenticated={false} />);

    expect(screen.getByText('Discover and Share Amazing Content')).toBeInTheDocument();
    expect(screen.getByText(/discover, learn, and contribute/i)).toBeInTheDocument();
  });

  it('shows Submit Content button when authenticated', () => {
    render(<HeroSection isAuthenticated={true} />);

    const submitButton = screen.getByRole('link', { name: /submit content/i });
    expect(submitButton).toBeInTheDocument();
    expect(submitButton).toHaveAttribute('href', '/submit');
  });

  it('hides Submit Content button when not authenticated', () => {
    render(<HeroSection isAuthenticated={false} />);

    const submitButton = screen.queryByRole('link', { name: /submit content/i });
    expect(submitButton).not.toBeInTheDocument();
  });

  it('renders hero image with correct attributes', () => {
    render(<HeroSection isAuthenticated={false} />);

    const heroImage = screen.getByAltText('FrontHub - Discover and Share Content');
    expect(heroImage).toBeInTheDocument();
  });
});
