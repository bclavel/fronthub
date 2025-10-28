/**
 * Integration Tests for Explore & Discovery System
 * End-to-end workflow tests for critical user journeys
 *
 * This test suite fills gaps in existing unit tests by testing
 * complete workflows from user action to final result.
 *
 * Focus: Integration between components, URL state management, and API calls
 * Note: Detailed UI interactions are covered by component-specific tests
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExplorePageClient from '@/components/ExplorePageClient';
import { IContent } from '@/lib/models/Content';

// Mock Next.js navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    refresh: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

// Mock fetch globally
global.fetch = jest.fn();

// Sample test data
const mockContentItems: IContent[] = [
  {
    _id: '1',
    title: 'React Basics',
    description: 'Learn React fundamentals',
    type: 'presentation',
    tags: ['react', 'javascript'],
    submittedAt: new Date('2024-01-15'),
    author: {
      _id: 'author1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    } as any,
    fileUrl: '/files/react-basics.pdf',
    viewCount: 100,
    likeCount: 25,
    likedBy: [],
    downloadCount: 15,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  } as IContent,
  {
    _id: '2',
    title: 'TypeScript Guide',
    description: 'TypeScript best practices',
    type: 'pdf',
    tags: ['typescript', 'javascript'],
    submittedAt: new Date('2024-01-20'),
    author: {
      _id: 'author2',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
    } as any,
    fileUrl: '/files/typescript-guide.pdf',
    viewCount: 150,
    likeCount: 40,
    likedBy: [],
    downloadCount: 30,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  } as IContent,
];

const mockAuthors = [
  { id: 'author1', name: 'John Doe' },
  { id: 'author2', name: 'Jane Smith' },
];

const mockTags = ['react', 'typescript', 'javascript', 'node'];

describe('Explore & Discovery - Integration Workflows', () => {
  const defaultProps = {
    initialContent: mockContentItems,
    initialFilters: {
      search: '',
      types: [],
      tags: [],
      author: null,
      dateFrom: null,
      dateTo: null,
      sort: 'newest' as const,
      page: 1,
    },
    initialPagination: {
      page: 1,
      limit: 12,
      total: 2,
      totalPages: 1,
      hasMore: false,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Default mock fetch responses
    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/content/tags')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ success: true, data: mockTags }),
        });
      }
      if (url.includes('/api/content/authors')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ success: true, data: mockAuthors }),
        });
      }
      if (url.includes('/api/content/explore')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            data: {
              content: mockContentItems,
              pagination: {
                page: 1,
                limit: 12,
                total: 2,
                totalPages: 1,
                hasMore: false,
              },
            },
          }),
        });
      }
      return Promise.reject(new Error('Unknown URL'));
    });
  });

  /**
   * Test 1: Complete search and filter combination workflow
   * Critical workflow: Search keyword + Apply type filter → URL contains both
   */
  it('should handle search combined with type filter', async () => {
    const user = userEvent.setup();
    render(<ExplorePageClient {...defaultProps} />);

    // Type search keyword
    const searchInput = screen.getByPlaceholderText(/search content/i);
    await user.type(searchInput, 'React');

    // Click search button
    const searchButton = screen.getByRole('button', { name: /search/i });
    await user.click(searchButton);

    // Wait for URL update with search param
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(
        expect.stringContaining('search=React')
      );
    });

    // Apply a type filter
    const presentationCheckbox = screen.getByRole('checkbox', { name: /presentation/i });
    await user.click(presentationCheckbox);

    // Verify URL includes both search and filter
    await waitFor(() => {
      const lastCall = mockPush.mock.calls[mockPush.mock.calls.length - 1][0];
      expect(lastCall).toContain('search=React');
      expect(lastCall).toContain('types=presentation');
    });
  });

  /**
   * Test 2: Multiple type filters combined
   * Critical workflow: Select multiple content types → URL contains all types
   */
  it('should apply multiple content type filters together', async () => {
    const user = userEvent.setup();
    render(<ExplorePageClient {...defaultProps} />);

    // Select presentation type
    const presentationCheckbox = screen.getByRole('checkbox', { name: /presentation/i });
    await user.click(presentationCheckbox);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(
        expect.stringContaining('types=presentation')
      );
    });

    // Select PDF type
    const pdfCheckbox = screen.getByRole('checkbox', { name: /pdf/i });
    await user.click(pdfCheckbox);

    // Verify URL contains both types
    await waitFor(() => {
      const lastCall = mockPush.mock.calls[mockPush.mock.calls.length - 1][0];
      expect(lastCall).toContain('types=');
      expect(lastCall).toContain('presentation');
      expect(lastCall).toContain('pdf');
    });
  });

  /**
   * Test 3: Filter chip removal workflow
   * Critical workflow: Click filter chip X → Filter removed from URL
   */
  it('should update URL when filter chip is removed', async () => {
    const user = userEvent.setup();
    const propsWithFilter = {
      ...defaultProps,
      initialFilters: {
        ...defaultProps.initialFilters,
        types: ['presentation'],
      },
    };

    render(<ExplorePageClient {...propsWithFilter} />);

    // Verify filter chip is displayed
    expect(screen.getByText(/Type: Presentation/i)).toBeInTheDocument();

    // Click the remove button on the chip
    const removeButton = screen.getByRole('button', {
      name: /remove type: presentation filter/i
    });
    await user.click(removeButton);

    // Verify URL is updated (filter removed)
    await waitFor(() => {
      const lastCall = mockPush.mock.calls[mockPush.mock.calls.length - 1][0];
      expect(lastCall).not.toContain('types=presentation');
    });
  });

  /**
   * Test 4: Sort change workflow
   * Critical workflow: Change sort order → URL updated with new sort
   */
  it('should update URL when sort option changes', async () => {
    const user = userEvent.setup();
    render(<ExplorePageClient {...defaultProps} />);

    // Open sort dropdown
    const sortButton = screen.getByRole('button', { name: /sort by/i });
    await user.click(sortButton);

    // Select "Most Viewed" option
    const mostViewedOption = screen.getByRole('menuitem', { name: /most viewed/i });
    await user.click(mostViewedOption);

    // Verify URL updated with sort parameter
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(
        expect.stringContaining('sort=mostViewed')
      );
    });
  });

  /**
   * Test 5: Clear all filters workflow
   * Critical workflow: Apply filters → Clear all → URL reset to base
   */
  it('should reset all filters when clear all is clicked', async () => {
    const user = userEvent.setup();
    const propsWithFilters = {
      ...defaultProps,
      initialFilters: {
        ...defaultProps.initialFilters,
        types: ['presentation'],
        tags: ['react'],
      },
    };

    render(<ExplorePageClient {...propsWithFilters} />);

    // Verify filters are active
    expect(screen.getByText(/Type: Presentation/i)).toBeInTheDocument();
    expect(screen.getByText(/Tag: react/i)).toBeInTheDocument();

    // Click Clear All Filters button
    const clearButton = screen.getByRole('button', { name: /clear all filters/i });
    await user.click(clearButton);

    // Verify URL is reset to base explore page
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/explore');
    });
  });

  /**
   * Test 6: Load More pagination workflow
   * Critical workflow: Load More → URL page parameter incremented
   */
  it('should increment page when Load More is clicked', async () => {
    const user = userEvent.setup();
    const propsWithMore = {
      ...defaultProps,
      initialPagination: {
        ...defaultProps.initialPagination,
        total: 24,
        totalPages: 2,
        hasMore: true,
      },
    };

    render(<ExplorePageClient {...propsWithMore} />);

    // Click Load More button
    const loadMoreButton = screen.getByRole('button', { name: /load more content/i });
    await user.click(loadMoreButton);

    // Verify page 2 is requested in URL
    await waitFor(() => {
      const lastCall = mockPush.mock.calls[mockPush.mock.calls.length - 1][0];
      expect(lastCall).toContain('page=2');
    });
  });

  /**
   * Test 7: URL state restoration workflow
   * Critical workflow: Initial props with filters → State displayed correctly
   */
  it('should display restored filter state from URL', () => {
    const propsWithUrlState = {
      ...defaultProps,
      initialFilters: {
        search: 'react',
        types: ['presentation', 'pdf'],
        tags: ['javascript'],
        author: null,
        dateFrom: null,
        dateTo: null,
        sort: 'mostViewed' as const,
        page: 1,
      },
    };

    render(<ExplorePageClient {...propsWithUrlState} />);

    // Verify search input has value
    const searchInput = screen.getByPlaceholderText(/search content/i) as HTMLInputElement;
    expect(searchInput.value).toBe('react');

    // Verify filter chips are displayed
    expect(screen.getByText(/Type: Presentation/i)).toBeInTheDocument();
    expect(screen.getByText(/Type: PDF/i)).toBeInTheDocument();
    expect(screen.getByText(/Tag: javascript/i)).toBeInTheDocument();

    // Verify sort dropdown shows correct value
    expect(screen.getByText(/Most Viewed/i)).toBeInTheDocument();
  });

  /**
   * Test 8: Filter triggers API call
   * Critical workflow: Filter change → API fetch with correct parameters
   */
  it('should fetch content with filter parameters', async () => {
    const user = userEvent.setup();
    render(<ExplorePageClient {...defaultProps} />);

    // Apply a filter
    const pdfCheckbox = screen.getByRole('checkbox', { name: /pdf/i });
    await user.click(pdfCheckbox);

    // Verify API is called with filter
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('types=pdf'),
        expect.any(Object)
      );
    });
  });

  /**
   * Test 9: Search triggers API call
   * Critical workflow: Search submission → API fetch with search parameter
   */
  it('should fetch content when search is submitted', async () => {
    const user = userEvent.setup();
    render(<ExplorePageClient {...defaultProps} />);

    // Clear previous fetch calls from component mount
    (global.fetch as jest.Mock).mockClear();

    const searchInput = screen.getByPlaceholderText(/search content/i);
    await user.type(searchInput, 'typescript');

    const searchButton = screen.getByRole('button', { name: /search/i });
    await user.click(searchButton);

    // Verify API is called with search parameter
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('search=typescript'),
        expect.any(Object)
      );
    });
  });

  /**
   * Test 10: Multiple filters with search workflow
   * Critical workflow: Search + Type filter + Sort → URL contains all parameters
   */
  it('should combine search, filters, and sort in URL', async () => {
    const user = userEvent.setup();
    render(<ExplorePageClient {...defaultProps} />);

    // Enter search
    const searchInput = screen.getByPlaceholderText(/search content/i);
    await user.type(searchInput, 'React');

    const searchButton = screen.getByRole('button', { name: /search/i });
    await user.click(searchButton);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalled();
    });

    // Apply type filter
    const presentationCheckbox = screen.getByRole('checkbox', { name: /presentation/i });
    await user.click(presentationCheckbox);

    await waitFor(() => {
      const lastCall = mockPush.mock.calls[mockPush.mock.calls.length - 1][0];
      expect(lastCall).toContain('search=React');
      expect(lastCall).toContain('types=presentation');
    });

    // Change sort
    const sortButton = screen.getByRole('button', { name: /sort by/i });
    await user.click(sortButton);

    const mostLikedOption = screen.getByRole('menuitem', { name: /most liked/i });
    await user.click(mostLikedOption);

    // Verify all parameters in URL
    await waitFor(() => {
      const lastCall = mockPush.mock.calls[mockPush.mock.calls.length - 1][0];
      expect(lastCall).toContain('search=React');
      expect(lastCall).toContain('types=presentation');
      expect(lastCall).toContain('sort=mostLiked');
    });
  });
});
