/**
 * Tests for ExplorePageClient Component
 * Focused tests for filter integration, URL state management, and API calls
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter, useSearchParams } from 'next/navigation';
import ExplorePageClient from '../ExplorePageClient';

// Mock Next.js navigation hooks
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

// Mock child components
jest.mock('../ExploreFilters', () => {
  return function MockExploreFilters({ filters, onFilterChange, onClearFilters }: any) {
    return (
      <div data-testid="explore-filters">
        <button onClick={() => onFilterChange('types', ['pdf'])}>
          Change Type Filter
        </button>
        <button onClick={() => onClearFilters()}>
          Clear All Filters
        </button>
      </div>
    );
  };
});

jest.mock('../SearchBar', () => {
  return function MockSearchBar({ value, onChange, onSearch }: any) {
    return (
      <div data-testid="search-bar">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          data-testid="search-input"
        />
        <button onClick={onSearch} data-testid="search-button">
          Search
        </button>
      </div>
    );
  };
});

jest.mock('../FilterChips', () => {
  return function MockFilterChips({ filters, onRemoveFilter }: any) {
    return (
      <div data-testid="filter-chips">
        {filters.types.map((type: string) => (
          <button
            key={type}
            onClick={() => onRemoveFilter('types', type)}
            data-testid={`remove-${type}`}
          >
            Remove {type}
          </button>
        ))}
      </div>
    );
  };
});

jest.mock('../ContentGrid', () => {
  return function MockContentGrid({ content, loading }: any) {
    return (
      <div data-testid="content-grid">
        {loading ? (
          <div data-testid="loading">Loading...</div>
        ) : (
          <div data-testid="content-count">{content.length} items</div>
        )}
      </div>
    );
  };
});

jest.mock('../LoadMoreButton', () => {
  return function MockLoadMoreButton({ onClick, hasMore }: any) {
    return hasMore ? (
      <button onClick={onClick} data-testid="load-more-button">
        Load More
      </button>
    ) : null;
  };
});

describe('ExplorePageClient', () => {
  const mockPush = jest.fn();
  const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
  const mockUseSearchParams = useSearchParams as jest.MockedFunction<typeof useSearchParams>;

  const defaultProps = {
    initialContent: [],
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
      total: 0,
      totalPages: 0,
      hasMore: false,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRouter.mockReturnValue({
      push: mockPush,
      replace: jest.fn(),
      refresh: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      prefetch: jest.fn(),
    } as any);

    mockUseSearchParams.mockReturnValue(new URLSearchParams() as any);

    // Mock fetch
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          content: [],
          pagination: {
            page: 1,
            limit: 12,
            total: 0,
            totalPages: 0,
            hasMore: false,
          },
        },
      }),
    });
  });

  describe('Component Rendering', () => {
    it('should render ExploreFilters and ContentGrid', () => {
      render(<ExplorePageClient {...defaultProps} />);

      expect(screen.getByTestId('explore-filters')).toBeInTheDocument();
      expect(screen.getByTestId('content-grid')).toBeInTheDocument();
    });

    it('should render SearchBar', () => {
      render(<ExplorePageClient {...defaultProps} />);

      expect(screen.getByTestId('search-bar')).toBeInTheDocument();
    });
  });

  describe('Filter Change Updates URL and Triggers API Call', () => {
    it('should update URL when filter changes', async () => {
      render(<ExplorePageClient {...defaultProps} />);

      const changeFilterButton = screen.getByText('Change Type Filter');
      fireEvent.click(changeFilterButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(
          expect.stringContaining('types=pdf')
        );
      });
    });

    it('should trigger API call when filter changes', async () => {
      render(<ExplorePageClient {...defaultProps} />);

      const changeFilterButton = screen.getByText('Change Type Filter');
      fireEvent.click(changeFilterButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/content/explore'),
          expect.any(Object)
        );
      });
    });
  });

  describe('Search Submission', () => {
    it('should update URL when search is submitted', async () => {
      render(<ExplorePageClient {...defaultProps} />);

      const searchInput = screen.getByTestId('search-input');
      const searchButton = screen.getByTestId('search-button');

      fireEvent.change(searchInput, { target: { value: 'react' } });
      fireEvent.click(searchButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(
          expect.stringContaining('search=react')
        );
      });
    });

    it('should fetch content when search is submitted', async () => {
      render(<ExplorePageClient {...defaultProps} />);

      const searchInput = screen.getByTestId('search-input');
      const searchButton = screen.getByTestId('search-button');

      fireEvent.change(searchInput, { target: { value: 'typescript' } });
      fireEvent.click(searchButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('search=typescript'),
          expect.any(Object)
        );
      });
    });
  });

  describe('Load More Functionality', () => {
    it('should append content to existing list when Load More is clicked', async () => {
      const propsWithMore = {
        ...defaultProps,
        initialContent: [{ _id: '1', title: 'Content 1' }],
        initialPagination: {
          ...defaultProps.initialPagination,
          total: 24,
          hasMore: true,
        },
      };

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: [{ _id: '2', title: 'Content 2' }],
            pagination: {
              page: 2,
              limit: 12,
              total: 24,
              totalPages: 2,
              hasMore: false,
            },
          },
        }),
      });

      render(<ExplorePageClient {...propsWithMore} />);

      const loadMoreButton = screen.getByTestId('load-more-button');
      fireEvent.click(loadMoreButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('page=2'),
          expect.any(Object)
        );
      });
    });
  });

  describe('Filter Removal', () => {
    it('should update URL and fetch content when filter is removed', async () => {
      const propsWithFilters = {
        ...defaultProps,
        initialFilters: {
          ...defaultProps.initialFilters,
          types: ['pdf'],
        },
      };

      render(<ExplorePageClient {...propsWithFilters} />);

      const removeButton = screen.getByTestId('remove-pdf');
      fireEvent.click(removeButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalled();
        expect(global.fetch).toHaveBeenCalled();
      });
    });
  });

  describe('Clear All Filters', () => {
    it('should reset filters and update URL when clear all is clicked', async () => {
      const propsWithFilters = {
        ...defaultProps,
        initialFilters: {
          ...defaultProps.initialFilters,
          types: ['pdf'],
          tags: ['react'],
        },
      };

      render(<ExplorePageClient {...propsWithFilters} />);

      const clearButton = screen.getByText('Clear All Filters');
      fireEvent.click(clearButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/explore');
      });
    });
  });
});
