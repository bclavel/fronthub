/**
 * EmptyState Component Tests
 * Tests for empty state display with optional CTA button
 */

import { render, screen } from '@testing-library/react';
import { FileText } from 'lucide-react';
import EmptyState from '@/components/EmptyState';

// Mock Next.js Link component
jest.mock('next/link', () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
  MockLink.displayName = 'Link';
  return MockLink;
});

describe('EmptyState Component', () => {
  it('renders title and description', () => {
    render(
      <EmptyState
        title="No content available"
        description="Be the first to submit content!"
      />
    );

    expect(screen.getByText('No content available')).toBeInTheDocument();
    expect(screen.getByText('Be the first to submit content!')).toBeInTheDocument();
  });

  it('renders optional icon when provided', () => {
    render(
      <EmptyState
        title="No content"
        description="Submit content now"
        icon={<FileText data-testid="empty-icon" className="h-12 w-12" />}
      />
    );

    expect(screen.getByTestId('empty-icon')).toBeInTheDocument();
  });

  it('renders CTA button with correct link when action props provided', () => {
    render(
      <EmptyState
        title="No content"
        description="Submit content now"
        actionLabel="Submit Content"
        actionHref="/submit"
      />
    );

    const ctaButton = screen.getByRole('link', { name: /submit content/i });
    expect(ctaButton).toBeInTheDocument();
    expect(ctaButton).toHaveAttribute('href', '/submit');
  });

  it('does not render CTA button when action props not provided', () => {
    render(
      <EmptyState
        title="No content"
        description="Check back later"
      />
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
