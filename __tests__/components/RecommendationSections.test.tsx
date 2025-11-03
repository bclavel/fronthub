/**
 * Tests for Recommendation UI Components
 * Focused tests for RelatedContentSection and MoreFromAuthorSection
 * Tests critical component behaviors: grid rendering, responsive display, empty states
 */

import { render, screen, waitFor } from '@testing-library/react';
import RelatedContentSection from '@/components/RelatedContentSection';
import MoreFromAuthorSection from '@/components/MoreFromAuthorSection';

// Mock content data
const mockRelatedContent = [
  {
    _id: '1',
    title: 'Related Content 1',
    description: 'Description 1',
    type: 'presentation',
    tags: ['react', 'nextjs'],
    author: {
      _id: 'author1',
      id: 'author1',
      firstName: 'John',
      lastName: 'Doe',
    },
    viewCount: 100,
    likeCount: 10,
    submittedAt: '2025-01-01T00:00:00.000Z',
  },
  {
    _id: '2',
    title: 'Related Content 2',
    description: 'Description 2',
    type: 'pdf',
    tags: ['typescript', 'testing'],
    author: {
      _id: 'author2',
      id: 'author2',
      firstName: 'Jane',
      lastName: 'Smith',
    },
    viewCount: 200,
    likeCount: 20,
    submittedAt: '2025-01-02T00:00:00.000Z',
  },
];

const mockAuthorContent = [
  {
    _id: '3',
    title: 'Author Content 1',
    description: 'Description 3',
    type: 'presentation',
    tags: ['react', 'hooks'],
    author: {
      _id: 'author1',
      id: 'author1',
      firstName: 'John',
      lastName: 'Doe',
    },
    viewCount: 150,
    likeCount: 15,
    submittedAt: '2025-01-03T00:00:00.000Z',
  },
];

// Mock fetch globally
global.fetch = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  // Mock window.innerWidth for responsive behavior
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 1024,
  });
});

describe('RelatedContentSection', () => {
  it('renders loading skeleton while fetching data', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves to keep in loading state
    );

    render(<RelatedContentSection contentId="test-id" />);

    expect(screen.getByText('Related Content')).toBeInTheDocument();
    // Check for loading skeleton elements (animate-pulse class)
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders related content grid correctly after data loads', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          related: mockRelatedContent,
          count: mockRelatedContent.length,
        },
      }),
    });

    render(<RelatedContentSection contentId="test-id" />);

    await waitFor(() => {
      expect(screen.getByText('Related Content 1')).toBeInTheDocument();
    });

    expect(screen.getByText('Related Content 2')).toBeInTheDocument();
    expect(screen.getByText('Description 1')).toBeInTheDocument();
  });

  it('renders empty state when no related content is available', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          related: [],
          count: 0,
        },
      }),
    });

    render(<RelatedContentSection contentId="test-id" />);

    await waitFor(() => {
      expect(screen.getByText('No Related Content Found')).toBeInTheDocument();
    });

    expect(
      screen.getByText(/There are no related items available at this time/i)
    ).toBeInTheDocument();
  });

  it('uses responsive grid layout with proper Tailwind classes', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          related: mockRelatedContent,
          count: mockRelatedContent.length,
        },
      }),
    });

    const { container } = render(<RelatedContentSection contentId="test-id" />);

    await waitFor(() => {
      expect(screen.getByText('Related Content 1')).toBeInTheDocument();
    });

    // Check for responsive grid classes
    const gridElement = container.querySelector('.grid');
    expect(gridElement).toHaveClass('grid-cols-2');
    expect(gridElement).toHaveClass('lg:grid-cols-3');
  });
});

describe('MoreFromAuthorSection', () => {
  it('renders loading skeleton while fetching data', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves to keep in loading state
    );

    render(<MoreFromAuthorSection authorId="author1" />);

    expect(screen.getByText('More from this Author')).toBeInTheDocument();
    // Check for loading skeleton elements
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders author content grid correctly after data loads', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          content: mockAuthorContent,
          count: mockAuthorContent.length,
        },
      }),
    });

    render(<MoreFromAuthorSection authorId="author1" />);

    await waitFor(() => {
      expect(screen.getByText('Author Content 1')).toBeInTheDocument();
    });

    expect(screen.getByText('Description 3')).toBeInTheDocument();
  });

  it('renders empty state when author has no content', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          content: [],
          count: 0,
        },
      }),
    });

    render(<MoreFromAuthorSection authorId="author1" />);

    await waitFor(() => {
      expect(screen.getByText('No Other Content from this Author')).toBeInTheDocument();
    });

    expect(
      screen.getByText(/This author has not submitted any other content yet/i)
    ).toBeInTheDocument();
  });

  it('passes currentContentId query param when provided', async () => {
    let fetchUrl = '';

    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      fetchUrl = url;
      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: mockAuthorContent,
            count: mockAuthorContent.length,
          },
        }),
      });
    });

    render(
      <MoreFromAuthorSection
        authorId="author1"
        currentContentId="content123"
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Author Content 1')).toBeInTheDocument();
    });

    expect(fetchUrl).toContain('currentContentId=content123');
  });

  it('uses custom title when provided', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    );

    render(
      <MoreFromAuthorSection
        authorId="author1"
        title="Other Articles by John"
      />
    );

    expect(screen.getByText('Other Articles by John')).toBeInTheDocument();
  });

  it('integrates with ContentCard component correctly', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          content: mockAuthorContent,
          count: mockAuthorContent.length,
        },
      }),
    });

    render(<MoreFromAuthorSection authorId="author1" />);

    await waitFor(() => {
      expect(screen.getByText('Author Content 1')).toBeInTheDocument();
    });

    // Verify ContentCard elements are present
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Description 3')).toBeInTheDocument();
  });

  it('uses responsive grid layout with proper Tailwind classes', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          content: mockAuthorContent,
          count: mockAuthorContent.length,
        },
      }),
    });

    const { container } = render(<MoreFromAuthorSection authorId="author1" />);

    await waitFor(() => {
      expect(screen.getByText('Author Content 1')).toBeInTheDocument();
    });

    // Check for responsive grid classes
    const gridElement = container.querySelector('.grid');
    expect(gridElement).toHaveClass('grid-cols-2');
    expect(gridElement).toHaveClass('lg:grid-cols-3');
  });
});
