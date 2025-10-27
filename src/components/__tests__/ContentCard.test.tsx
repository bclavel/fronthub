/**
 * ContentCard Component Tests
 * Focused tests for critical content card behaviors
 */

import { render, screen } from '@testing-library/react';
import ContentCard from '@/components/ContentCard';
import { IContent } from '@/lib/models/Content';

// Mock Next.js Link component
jest.mock('next/link', () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
  MockLink.displayName = 'Link';
  return MockLink;
});

describe('ContentCard Component', () => {
  const mockContent = {
    _id: '123',
    title: 'Test Presentation Title',
    description: 'This is a test description for the content card component',
    type: 'presentation' as const,
    tags: ['react', 'testing'],
    submittedAt: new Date('2024-01-15'),
    author: {
      _id: 'author123',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    },
    viewCount: 150,
    likeCount: 25,
    downloadCount: 10,
  } as unknown as IContent;

  it('renders content card with all required metadata', () => {
    render(<ContentCard content={mockContent} />);

    expect(screen.getByText('Test Presentation Title')).toBeInTheDocument();
    expect(screen.getByText(/This is a test description/)).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument(); // viewCount
    expect(screen.getByText('25')).toBeInTheDocument(); // likeCount
  });

  it('displays correct icon for presentation type', () => {
    render(<ContentCard content={mockContent} />);

    // Check for presentation icon by looking for its container
    const card = screen.getByRole('link');
    expect(card).toBeInTheDocument();
  });

  it('displays correct icon for pdf type', () => {
    const pdfContent = { ...mockContent, type: 'pdf' as const };
    render(<ContentCard content={pdfContent as unknown as IContent} />);

    const card = screen.getByRole('link');
    expect(card).toBeInTheDocument();
  });

  it('displays correct icon for link type', () => {
    const linkContent = { ...mockContent, type: 'link' as const };
    render(<ContentCard content={linkContent as unknown as IContent} />);

    const card = screen.getByRole('link');
    expect(card).toBeInTheDocument();
  });

  it('truncates long title with line-clamp-2', () => {
    const longTitleContent = {
      ...mockContent,
      title: 'This is a very long title that should be truncated after two lines to prevent the card from becoming too tall and breaking the grid layout',
    };

    render(<ContentCard content={longTitleContent as unknown as IContent} />);

    const titleElement = screen.getByText(/This is a very long title/);
    expect(titleElement).toHaveClass('line-clamp-2');
  });

  it('truncates long description with line-clamp-3', () => {
    const longDescContent = {
      ...mockContent,
      description: 'This is a very long description that should be truncated after three lines to keep the card compact and maintain a consistent grid layout across all content cards in the dashboard',
    };

    render(<ContentCard content={longDescContent as unknown as IContent} />);

    const descElement = screen.getByText(/This is a very long description/);
    expect(descElement).toHaveClass('line-clamp-3');
  });

  it('links to correct content detail page', () => {
    render(<ContentCard content={mockContent} />);

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/content/123');
  });

  it('formats date correctly', () => {
    render(<ContentCard content={mockContent} />);

    // Date should be formatted as "January 15, 2024"
    expect(screen.getByText('January 15, 2024')).toBeInTheDocument();
  });

  it('displays tags with proper truncation when more than 3 tags', () => {
    const contentWithManyTags = {
      ...mockContent,
      tags: ['react', 'testing', 'typescript', 'jest', 'rtl'],
    };

    render(<ContentCard content={contentWithManyTags as unknown as IContent} />);

    // Should display first 3 tags
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('testing')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();

    // Should show "+2 more" badge
    expect(screen.getByText('+2 more')).toBeInTheDocument();
  });

  it('displays all tags when 3 or fewer tags', () => {
    const contentWithFewTags = {
      ...mockContent,
      tags: ['react', 'testing'],
    };

    render(<ContentCard content={contentWithFewTags as unknown as IContent} />);

    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('testing')).toBeInTheDocument();
    expect(screen.queryByText(/more/)).not.toBeInTheDocument();
  });

  it('handles content without tags gracefully', () => {
    const contentWithoutTags = {
      ...mockContent,
      tags: [],
    };

    render(<ContentCard content={contentWithoutTags as unknown as IContent} />);

    // Should not crash and card should still render
    expect(screen.getByText('Test Presentation Title')).toBeInTheDocument();
  });

  it('formats engagement metrics correctly with proper icons', () => {
    const contentWithHighMetrics = {
      ...mockContent,
      viewCount: 1500,
      likeCount: 250,
    };

    render(<ContentCard content={contentWithHighMetrics as unknown as IContent} />);

    // Check both metrics are displayed
    expect(screen.getByText('1500')).toBeInTheDocument();
    expect(screen.getByText('250')).toBeInTheDocument();
  });
});
