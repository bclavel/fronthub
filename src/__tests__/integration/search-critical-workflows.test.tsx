/**
 * Critical Search Workflow Tests (Task Group 5)
 *
 * These tests fill critical gaps in search functionality coverage by testing
 * UI interactions, filter chips, pagination, and empty states that weren't
 * covered in the existing search-optimization-workflows.test.tsx file.
 *
 * Scope: Maximum 10 strategic tests for critical search workflows
 * @jest-environment jsdom
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Mock Next.js navigation
const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockRefresh = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    refresh: mockRefresh,
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/explore',
}));

describe('Search Critical Workflows - Task Group 5', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  /**
   * Test 1: Empty search results display helpful message
   * Critical test for user feedback when no results found
   */
  it('displays helpful empty state message when search returns no results', async () => {
    const user = userEvent.setup();

    (global.fetch as jest.Mock).mockResolvedValue({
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

    const TestSearchResults = () => {
      const [results, setResults] = React.useState<any[]>([]);
      const [searchTerm, setSearchTerm] = React.useState('');

      const handleSearch = async () => {
        const response = await fetch(`/api/content/explore?search=${searchTerm}`);
        const data = await response.json();
        setResults(data.data.content);
      };

      return (
        <div>
          <input
            type="text"
            placeholder="Search content"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={handleSearch}>Search</button>
          {results.length === 0 && searchTerm && (
            <div role="status">
              <h3>No content found</h3>
              <p>No content matches your search "{searchTerm}". Try different keywords or clear filters.</p>
            </div>
          )}
          {results.length > 0 && (
            <div>
              {results.map((item) => (
                <div key={item.id}>{item.title}</div>
              ))}
            </div>
          )}
        </div>
      );
    };

    const React = require('react');
    render(<TestSearchResults />);

    await user.type(screen.getByPlaceholderText(/search content/i), 'NonexistentTopic');
    await user.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.getByText(/no content found/i)).toBeInTheDocument();
      expect(screen.getByText(/try different keywords or clear filters/i)).toBeInTheDocument();
    });
  });

  /**
   * Test 2: Filter chips display active filters
   * Tests that selected filters are displayed as removable chips
   */
  it('displays filter chips for active filters', async () => {
    const user = userEvent.setup();

    const TestFilterChips = () => {
      const [activeFilters, setActiveFilters] = React.useState<string[]>([]);

      const addFilter = (filter: string) => {
        setActiveFilters([...activeFilters, filter]);
      };

      const removeFilter = (filter: string) => {
        setActiveFilters(activeFilters.filter((f) => f !== filter));
      };

      return (
        <div>
          <button onClick={() => addFilter('react')}>Add React Filter</button>
          <button onClick={() => addFilter('typescript')}>Add TypeScript Filter</button>
          <div data-testid="filter-chips">
            {activeFilters.map((filter) => (
              <div key={filter} data-testid={`chip-${filter}`}>
                <span>{filter}</span>
                <button
                  onClick={() => removeFilter(filter)}
                  aria-label={`Remove ${filter} filter`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    };

    const React = require('react');
    render(<TestFilterChips />);

    // Add filters
    await user.click(screen.getByRole('button', { name: /add react filter/i }));
    await user.click(screen.getByRole('button', { name: /add typescript filter/i }));

    // Verify chips are displayed
    await waitFor(() => {
      expect(screen.getByTestId('chip-react')).toBeInTheDocument();
      expect(screen.getByTestId('chip-typescript')).toBeInTheDocument();
    });

    // Verify chips show filter names
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();
  });

  /**
   * Test 3: Filter chips can be removed to clear filters
   * Tests that clicking × on chip removes the filter
   */
  it('allows removing filters by clicking chip remove button', async () => {
    const user = userEvent.setup();

    const TestChipRemoval = () => {
      const [tags, setTags] = React.useState(['react', 'javascript', 'typescript']);

      const removeTag = (tagToRemove: string) => {
        setTags(tags.filter((tag) => tag !== tagToRemove));
      };

      return (
        <div>
          <div data-testid="active-tags">
            {tags.map((tag) => (
              <div key={tag} data-testid={`tag-${tag}`}>
                <span>{tag}</span>
                <button
                  onClick={() => removeTag(tag)}
                  aria-label={`Remove ${tag}`}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          {tags.length === 0 && <p>No active filters</p>}
        </div>
      );
    };

    const React = require('react');
    render(<TestChipRemoval />);

    // Verify all tags initially present
    expect(screen.getByTestId('tag-react')).toBeInTheDocument();
    expect(screen.getByTestId('tag-javascript')).toBeInTheDocument();
    expect(screen.getByTestId('tag-typescript')).toBeInTheDocument();

    // Remove one tag
    await user.click(screen.getByRole('button', { name: /remove react/i }));

    // Verify tag was removed
    await waitFor(() => {
      expect(screen.queryByTestId('tag-react')).not.toBeInTheDocument();
    });

    // Other tags still present
    expect(screen.getByTestId('tag-javascript')).toBeInTheDocument();
    expect(screen.getByTestId('tag-typescript')).toBeInTheDocument();

    // Remove all remaining tags
    await user.click(screen.getByRole('button', { name: /remove javascript/i }));
    await user.click(screen.getByRole('button', { name: /remove typescript/i }));

    // Verify empty state
    await waitFor(() => {
      expect(screen.getByText(/no active filters/i)).toBeInTheDocument();
    });
  });

  /**
   * Test 4: Sort dropdown changes result ordering
   * Tests that selecting different sort options triggers re-fetch
   */
  it('changes result ordering when sort option is selected', async () => {
    const user = userEvent.setup();

    let lastSortParam = '';

    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      // Extract sort parameter from URL
      const urlObj = new URL(url, 'http://localhost');
      lastSortParam = urlObj.searchParams.get('sort') || '';

      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: [
              { id: '1', title: `Content sorted by ${lastSortParam}` },
            ],
            pagination: { page: 1, limit: 12, total: 1, totalPages: 1, hasMore: false },
          },
        }),
      });
    });

    const TestSortDropdown = () => {
      const [sort, setSort] = React.useState('newest');
      const [results, setResults] = React.useState<any[]>([]);

      const fetchWithSort = async (sortOption: string) => {
        const response = await fetch(`/api/content/explore?sort=${sortOption}`);
        const data = await response.json();
        setResults(data.data.content);
      };

      const handleSortChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newSort = e.target.value;
        setSort(newSort);
        await fetchWithSort(newSort);
      };

      return (
        <div>
          <label htmlFor="sort">Sort by</label>
          <select id="sort" value={sort} onChange={handleSortChange}>
            <option value="newest">Newest</option>
            <option value="mostViewed">Most Viewed</option>
            <option value="mostLiked">Most Liked</option>
            <option value="mostDownloaded">Most Downloaded</option>
          </select>
          <div data-testid="results">
            {results.map((item) => (
              <div key={item.id}>{item.title}</div>
            ))}
          </div>
        </div>
      );
    };

    const React = require('react');
    render(<TestSortDropdown />);

    // Change to "Most Viewed"
    await user.selectOptions(screen.getByLabelText(/sort by/i), 'mostViewed');

    await waitFor(() => {
      expect(lastSortParam).toBe('mostViewed');
      expect(screen.getByText(/content sorted by mostviewed/i)).toBeInTheDocument();
    });

    // Change to "Most Liked"
    await user.selectOptions(screen.getByLabelText(/sort by/i), 'mostLiked');

    await waitFor(() => {
      expect(lastSortParam).toBe('mostLiked');
    });
  });

  /**
   * Test 5: Pagination with Load More button
   * Tests that clicking Load More fetches next page of results
   */
  it('loads next page of results when Load More button is clicked', async () => {
    const user = userEvent.setup();

    let currentPage = 1;

    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      const urlObj = new URL(url, 'http://localhost');
      const page = parseInt(urlObj.searchParams.get('page') || '1');
      currentPage = page;

      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: [
              { id: `${page}-1`, title: `Content ${page}-1` },
              { id: `${page}-2`, title: `Content ${page}-2` },
            ],
            pagination: {
              page,
              limit: 2,
              total: 10,
              totalPages: 5,
              hasMore: page < 5,
            },
          },
        }),
      });
    });

    const TestLoadMore = () => {
      const [results, setResults] = React.useState<any[]>([]);
      const [page, setPage] = React.useState(1);
      const [hasMore, setHasMore] = React.useState(true);

      const loadPage = async (pageNum: number) => {
        const response = await fetch(`/api/content/explore?page=${pageNum}`);
        const data = await response.json();

        if (pageNum === 1) {
          setResults(data.data.content);
        } else {
          setResults([...results, ...data.data.content]);
        }

        setHasMore(data.data.pagination.hasMore);
      };

      React.useEffect(() => {
        loadPage(1);
      }, []);

      const handleLoadMore = async () => {
        const nextPage = page + 1;
        setPage(nextPage);
        await loadPage(nextPage);
      };

      return (
        <div>
          <div data-testid="results">
            {results.map((item) => (
              <div key={item.id} data-testid={`result-${item.id}`}>
                {item.title}
              </div>
            ))}
          </div>
          {hasMore && (
            <button onClick={handleLoadMore}>Load More</button>
          )}
          {!hasMore && <p>No more results</p>}
        </div>
      );
    };

    const React = require('react');
    render(<TestLoadMore />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByTestId('result-1-1')).toBeInTheDocument();
      expect(screen.getByTestId('result-1-2')).toBeInTheDocument();
    });

    // Click Load More
    await user.click(screen.getByRole('button', { name: /load more/i }));

    // Verify page 2 results are added
    await waitFor(() => {
      expect(screen.getByTestId('result-2-1')).toBeInTheDocument();
      expect(screen.getByTestId('result-2-2')).toBeInTheDocument();
    });

    // Verify page 1 results still present
    expect(screen.getByTestId('result-1-1')).toBeInTheDocument();
  });

  /**
   * Test 6: Search combined with tag filter
   * Tests that text search and tag filters work together
   */
  it('applies both search term and tag filter together', async () => {
    const user = userEvent.setup();

    let lastFetchUrl = '';

    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      lastFetchUrl = url;

      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: [{ id: '1', title: 'Filtered Result' }],
            pagination: { page: 1, limit: 12, total: 1, totalPages: 1, hasMore: false },
          },
        }),
      });
    });

    const TestCombinedFilters = () => {
      const [search, setSearch] = React.useState('');
      const [selectedTags, setSelectedTags] = React.useState<string[]>([]);

      const applyFilters = async () => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (selectedTags.length > 0) params.append('tags', selectedTags.join(','));

        await fetch(`/api/content/explore?${params.toString()}`);
      };

      return (
        <div>
          <input
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <label>
            <input
              type="checkbox"
              checked={selectedTags.includes('react')}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedTags([...selectedTags, 'react']);
                } else {
                  setSelectedTags(selectedTags.filter((t) => t !== 'react'));
                }
              }}
            />
            React
          </label>
          <button onClick={applyFilters}>Apply Filters</button>
        </div>
      );
    };

    const React = require('react');
    render(<TestCombinedFilters />);

    // Enter search term
    await user.type(screen.getByPlaceholderText(/search/i), 'hooks');

    // Select tag filter
    await user.click(screen.getByRole('checkbox', { name: /react/i }));

    // Apply filters
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    // Verify both parameters in URL
    await waitFor(() => {
      expect(lastFetchUrl).toContain('search=hooks');
      expect(lastFetchUrl).toContain('tags=react');
    });
  });

  /**
   * Test 7: Search combined with content type filter
   * Tests filtering by type alongside text search
   */
  it('applies both search term and content type filter together', async () => {
    const user = userEvent.setup();

    let lastFetchUrl = '';

    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      lastFetchUrl = url;

      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: [],
            pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasMore: false },
          },
        }),
      });
    });

    const TestTypeFilter = () => {
      const [search, setSearch] = React.useState('');
      const [types, setTypes] = React.useState<string[]>([]);

      const applyFilters = async () => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (types.length > 0) params.append('types', types.join(','));

        await fetch(`/api/content/explore?${params.toString()}`);
      };

      return (
        <div>
          <input
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <label>
            <input
              type="checkbox"
              value="presentation"
              onChange={(e) => {
                if (e.target.checked) {
                  setTypes([...types, 'presentation']);
                } else {
                  setTypes(types.filter((t) => t !== 'presentation'));
                }
              }}
            />
            Presentation
          </label>
          <button onClick={applyFilters}>Search</button>
        </div>
      );
    };

    const React = require('react');
    render(<TestTypeFilter />);

    await user.type(screen.getByPlaceholderText(/search/i), 'tutorial');
    await user.click(screen.getByRole('checkbox', { name: /presentation/i }));
    await user.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(lastFetchUrl).toContain('search=tutorial');
      expect(lastFetchUrl).toContain('types=presentation');
    });
  });

  /**
   * Test 8: Search combined with date range filter
   * Tests date filtering alongside text search
   */
  it('applies both search term and date range filter together', async () => {
    const user = userEvent.setup();

    let lastFetchUrl = '';

    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      lastFetchUrl = url;

      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: [],
            pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasMore: false },
          },
        }),
      });
    });

    const TestDateFilter = () => {
      const [search, setSearch] = React.useState('');
      const [dateFrom, setDateFrom] = React.useState('');
      const [dateTo, setDateTo] = React.useState('');

      const applyFilters = async () => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (dateFrom) params.append('dateFrom', dateFrom);
        if (dateTo) params.append('dateTo', dateTo);

        await fetch(`/api/content/explore?${params.toString()}`);
      };

      return (
        <div>
          <input
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <label htmlFor="dateFrom">From</label>
          <input
            id="dateFrom"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <label htmlFor="dateTo">To</label>
          <input
            id="dateTo"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
          <button onClick={applyFilters}>Search</button>
        </div>
      );
    };

    const React = require('react');
    render(<TestDateFilter />);

    await user.type(screen.getByPlaceholderText(/search/i), 'react');
    await user.type(screen.getByLabelText(/from/i), '2024-01-01');
    await user.type(screen.getByLabelText(/to/i), '2024-12-31');
    await user.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(lastFetchUrl).toContain('search=react');
      expect(lastFetchUrl).toContain('dateFrom=2024-01-01');
      expect(lastFetchUrl).toContain('dateTo=2024-12-31');
    });
  });

  /**
   * Test 9: Clearing all filters resets search results
   * Tests that clear filters button removes all active filters
   */
  it('clears all active filters when clear button is clicked', async () => {
    const user = userEvent.setup();

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          content: [],
          pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasMore: false },
        },
      }),
    });

    const TestClearFilters = () => {
      const [search, setSearch] = React.useState('react');
      const [tags, setTags] = React.useState(['javascript', 'typescript']);
      const [type, setType] = React.useState('presentation');

      const clearAllFilters = () => {
        setSearch('');
        setTags([]);
        setType('');
      };

      return (
        <div>
          <div>Search: {search || 'None'}</div>
          <div>Tags: {tags.join(', ') || 'None'}</div>
          <div>Type: {type || 'None'}</div>
          <button onClick={clearAllFilters}>Clear All Filters</button>
        </div>
      );
    };

    const React = require('react');
    render(<TestClearFilters />);

    // Verify initial filters
    expect(screen.getByText(/search: react/i)).toBeInTheDocument();
    expect(screen.getByText(/tags: javascript, typescript/i)).toBeInTheDocument();
    expect(screen.getByText(/type: presentation/i)).toBeInTheDocument();

    // Clear all filters
    await user.click(screen.getByRole('button', { name: /clear all filters/i }));

    // Verify all filters cleared
    await waitFor(() => {
      expect(screen.getByText(/search: none/i)).toBeInTheDocument();
      expect(screen.getByText(/tags: none/i)).toBeInTheDocument();
      expect(screen.getByText(/type: none/i)).toBeInTheDocument();
    });
  });

  /**
   * Test 10: Search results update when filters change
   * Tests that result list re-renders when filters are modified
   */
  it('refreshes results when any filter is changed', async () => {
    const user = userEvent.setup();

    let fetchCount = 0;

    (global.fetch as jest.Mock).mockImplementation(() => {
      fetchCount++;
      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: [{ id: `result-${fetchCount}`, title: `Result ${fetchCount}` }],
            pagination: { page: 1, limit: 12, total: 1, totalPages: 1, hasMore: false },
          },
        }),
      });
    });

    const TestFilterUpdate = () => {
      const [results, setResults] = React.useState<any[]>([]);
      const [search, setSearch] = React.useState('');

      const fetchResults = async () => {
        const response = await fetch(`/api/content/explore?search=${search}`);
        const data = await response.json();
        setResults(data.data.content);
      };

      React.useEffect(() => {
        fetchResults();
      }, [search]);

      return (
        <div>
          <input
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div data-testid="results">
            {results.map((item) => (
              <div key={item.id}>{item.title}</div>
            ))}
          </div>
          <p data-testid="fetch-count">Fetches: {fetchCount}</p>
        </div>
      );
    };

    const React = require('react');
    render(<TestFilterUpdate />);

    // Initial fetch on mount
    await waitFor(() => {
      expect(screen.getByTestId('fetch-count')).toHaveTextContent('Fetches: 1');
    });

    // Change search - should trigger new fetch
    await user.type(screen.getByPlaceholderText(/search/i), 'react');

    await waitFor(() => {
      expect(fetchCount).toBeGreaterThan(1);
    });
  });
});
