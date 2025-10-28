/**
 * ContentGrid Component Tests
 * Tests rendering of content cards, skeleton loaders, and empty states
 */

import { render, screen } from '@testing-library/react';
import ContentGrid from '@/components/ContentGrid';
import { IContent } from '@/lib/models/Content';

// Mock ContentCard component
jest.mock('@/components/ContentCard', () => {
  return function MockContentCard({ content }: { content: IContent }) {
    return <div data-testid={`content-card-${content._id}`}>{content.title}</div>;
  };
});

// Mock EmptyState component
jest.mock('@/components/EmptyState', () => {
  return function MockEmptyState({ title }: { title: string }) {
    return <div data-testid="empty-state">{title}</div>;
  };
});

describe('ContentGrid', () => {
  const mockContent: IContent[] = [
    {
      _id: '1',
      title: 'Test Content 1',
      description: 'Description 1',
      type: 'presentation',
      tags: ['react', 'typescript'],
      submittedAt: new Date('2024-01-01'),
      author: {
        _id: 'author1',
        firstName: 'John',
        lastName: 'Doe',
      } as any,
      fileUrl: '/test-file-1.pdf',
      viewCount: 10,
      likeCount: 5,
      likedBy: [],
      downloadCount: 3,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    } as IContent,
    {
      _id: '2',
      title: 'Test Content 2',
      description: 'Description 2',
      type: 'pdf',
      tags: ['javascript'],
      submittedAt: new Date('2024-01-02'),
      author: {
        _id: 'author2',
        firstName: 'Jane',
        lastName: 'Smith',
      } as any,
      fileUrl: '/test-file-2.pdf',
      viewCount: 20,
      likeCount: 8,
      likedBy: [],
      downloadCount: 6,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    } as IContent,
  ];

  it('renders ContentCard for each content item', () => {
    render(<ContentGrid content={mockContent} />);

    expect(screen.getByTestId('content-card-1')).toBeInTheDocument();
    expect(screen.getByTestId('content-card-2')).toBeInTheDocument();
    expect(screen.getByText('Test Content 1')).toBeInTheDocument();
    expect(screen.getByText('Test Content 2')).toBeInTheDocument();
  });

  it('shows skeleton loaders when loading', () => {
    render(<ContentGrid content={[]} loading={true} />);

    const skeletons = screen.getAllByTestId('content-card-skeleton');
    expect(skeletons).toHaveLength(12);

    // Check that skeletons have animate-pulse class
    skeletons.forEach(skeleton => {
      expect(skeleton).toHaveClass('animate-pulse');
    });
  });

  it('shows EmptyState when no content and not loading', () => {
    const emptyConfig = {
      title: 'No content found',
      description: 'Try adjusting your filters',
      actionLabel: 'Clear filters',
    };

    render(
      <ContentGrid
        content={[]}
        loading={false}
        emptyStateConfig={emptyConfig}
      />
    );

    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    expect(screen.getByText('No content found')).toBeInTheDocument();
  });

  it('renders grid with responsive classes', () => {
    const { container } = render(<ContentGrid content={mockContent} />);

    const grid = container.querySelector('.grid');
    expect(grid).toHaveClass('grid-cols-1');
    expect(grid).toHaveClass('sm:grid-cols-2');
    expect(grid).toHaveClass('lg:grid-cols-3');
  });

  it('does not show EmptyState when loading is true even with no content', () => {
    const emptyConfig = {
      title: 'No content found',
      description: 'Try adjusting your filters',
    };

    render(
      <ContentGrid
        content={[]}
        loading={true}
        emptyStateConfig={emptyConfig}
      />
    );

    expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('content-card-skeleton')).toHaveLength(12);
  });
});
