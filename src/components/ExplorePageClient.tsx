/**
 * ExplorePageClient Component
 * Client-side wrapper for explore page with filter integration and URL state management
 * Handles filter changes, search, sorting, and pagination
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, ArrowUpDown } from 'lucide-react';
import { IContent } from '@/lib/models/Content';
import { ExploreFilters, PaginationData, AuthorOption } from '@/types/explore';
import { buildExploreUrl } from '@/lib/utils/urlParams';
import ExploreFiltersComponent from '@/components/ExploreFilters';
import FilterChips from '@/components/FilterChips';
import SearchBar from '@/components/SearchBar';
import ContentGrid from '@/components/ContentGrid';
import LoadMoreButton from '@/components/LoadMoreButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ExplorePageClientProps {
  initialContent: IContent[];
  initialFilters: ExploreFilters;
  initialPagination: PaginationData;
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'mostViewed', label: 'Most Viewed' },
  { value: 'mostLiked', label: 'Most Liked' },
  { value: 'mostDownloaded', label: 'Most Downloaded' },
] as const;

export default function ExplorePageClient({
  initialContent,
  initialFilters,
  initialPagination,
}: ExplorePageClientProps) {
  // State management
  const [content, setContent] = useState<IContent[]>(initialContent);
  const [filters, setFilters] = useState<ExploreFilters>(initialFilters);
  const [pagination, setPagination] = useState<PaginationData>(initialPagination);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(initialFilters.search || '');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Next.js navigation hooks
  const router = useRouter();
  const searchParams = useSearchParams();

  /**
   * Fetch content from API with current filters
   */
  const fetchContent = async (newFilters: ExploreFilters, append: boolean = false) => {
    try {
      setLoading(true);

      const queryString = buildExploreUrl(newFilters);
      const response = await fetch(`/api/content/explore?${queryString}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch content');
      }

      const result = await response.json();

      if (result.success && result.data) {
        if (append) {
          // Append results for Load More
          setContent((prev) => [...prev, ...result.data.content]);
        } else {
          // Replace content for new search/filter
          setContent(result.data.content);
        }
        setPagination(result.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Update filters and URL
   */
  const updateFiltersAndUrl = (newFilters: ExploreFilters) => {
    setFilters(newFilters);
    const queryString = buildExploreUrl(newFilters);
    router.push(`/explore${queryString ? `?${queryString}` : ''}`);
    fetchContent(newFilters, false);
  };

  /**
   * Handle filter change
   */
  const handleFilterChange = (filterKey: string, value: any) => {
    const newFilters = {
      ...filters,
      [filterKey]: value,
      page: 1, // Reset to first page when filters change
    };
    updateFiltersAndUrl(newFilters);
  };

  /**
   * Handle remove filter
   */
  const handleRemoveFilter = (filterKey: string, value?: any) => {
    let newFilters = { ...filters };

    if (filterKey === 'types' && value) {
      newFilters.types = filters.types.filter((t) => t !== value);
    } else if (filterKey === 'tags' && value) {
      newFilters.tags = filters.tags.filter((t) => t !== value);
    } else if (filterKey === 'author') {
      newFilters.author = null;
    } else if (filterKey === 'dateRange') {
      newFilters.dateFrom = null;
      newFilters.dateTo = null;
    }

    newFilters.page = 1; // Reset to first page
    updateFiltersAndUrl(newFilters);
  };

  /**
   * Handle clear all filters
   */
  const handleClearFilters = () => {
    const clearedFilters: ExploreFilters = {
      search: '',
      types: [],
      tags: [],
      author: null,
      dateFrom: null,
      dateTo: null,
      sort: 'newest',
      page: 1,
    };
    setSearch('');
    updateFiltersAndUrl(clearedFilters);
    setMobileFiltersOpen(false);
  };

  /**
   * Handle search submission
   */
  const handleSearch = () => {
    const newFilters = {
      ...filters,
      search,
      page: 1, // Reset to first page on search
    };
    updateFiltersAndUrl(newFilters);
  };

  /**
   * Handle sort change
   */
  const handleSortChange = (sort: ExploreFilters['sort']) => {
    const newFilters = {
      ...filters,
      sort,
      page: 1, // Reset to first page on sort change
    };
    updateFiltersAndUrl(newFilters);
  };

  /**
   * Handle load more
   */
  const handleLoadMore = () => {
    const newFilters = {
      ...filters,
      page: filters.page + 1,
    };
    setFilters(newFilters);
    fetchContent(newFilters, true); // Append results
  };

  /**
   * Calculate active filter count for mobile badge
   */
  const activeFilterCount =
    filters.types.length +
    filters.tags.length +
    (filters.author ? 1 : 0) +
    (filters.dateFrom && filters.dateTo ? 1 : 0);

  /**
   * Get selected author for filter chips
   */
  const [selectedAuthorData, setSelectedAuthorData] = useState<AuthorOption | null>(null);

  useEffect(() => {
    if (filters.author) {
      // Fetch author data for display in filter chips
      fetch(`/api/content/authors`)
        .then((res) => res.json())
        .then((result) => {
          if (result.success && Array.isArray(result.data)) {
            const author = result.data.find((a: AuthorOption) => a.id === filters.author);
            setSelectedAuthorData(author || null);
          }
        })
        .catch((error) => console.error('Error fetching author data:', error));
    } else {
      setSelectedAuthorData(null);
    }
  }, [filters.author]);

  /**
   * Get current sort label
   */
  const currentSortLabel =
    SORT_OPTIONS.find((option) => option.value === filters.sort)?.label || 'Newest First';

  return (
    <div className="space-y-6
                    sm:space-y-8">
      {/* Desktop and Mobile Layout */}
      <div className="grid grid-cols-1 gap-6
                      lg:grid-cols-[300px_1fr]">
        {/* Desktop Filters Sidebar (hidden on mobile) */}
        <aside className="hidden
                          lg:block">
          <ExploreFiltersComponent
            filters={{
              types: filters.types,
              tags: filters.tags,
              author: filters.author,
              dateFrom: filters.dateFrom,
              dateTo: filters.dateTo,
            }}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
            isMobile={false}
          />
        </aside>

        {/* Main Content Area */}
        <div className="space-y-4
                        sm:space-y-6">
          {/* Search and Sort Header */}
          <div className="flex flex-col gap-4
                          sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            {/* Search Bar */}
            <div className="flex-1">
              <SearchBar
                value={search}
                onChange={setSearch}
                onSearch={handleSearch}
                resultCount={pagination.total}
                isSearchActive={filters.search !== ''}
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2
                            sm:gap-3">
              {/* Mobile Filters Button */}
              <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="relative
                               lg:hidden"
                    aria-label="Open filters"
                  >
                    <Filter className="mr-2 h-4 w-4
                                       sm:h-5 sm:w-5" />
                    Filters
                    {activeFilterCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-2 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
                        aria-label={`${activeFilterCount} active filters`}
                      >
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[90vh] overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <ExploreFiltersComponent
                      filters={{
                        types: filters.types,
                        tags: filters.tags,
                        author: filters.author,
                        dateFrom: filters.dateFrom,
                        dateTo: filters.dateTo,
                      }}
                      onFilterChange={handleFilterChange}
                      onClearFilters={handleClearFilters}
                      isMobile={true}
                    />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Sort Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    aria-label="Sort content"
                    aria-haspopup="true"
                  >
                    <ArrowUpDown className="mr-2 h-4 w-4
                                           sm:h-5 sm:w-5" />
                    <span className="hidden sm:inline">{currentSortLabel}</span>
                    <span className="sm:hidden">Sort</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {SORT_OPTIONS.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => handleSortChange(option.value)}
                      className={filters.sort === option.value ? 'bg-accent' : ''}
                    >
                      {option.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Active Filter Chips */}
          <FilterChips
            filters={{
              types: filters.types,
              tags: filters.tags,
              author: selectedAuthorData,
              dateFrom: filters.dateFrom,
              dateTo: filters.dateTo,
            }}
            onRemoveFilter={handleRemoveFilter}
          />

          {/* Content Grid */}
          <ContentGrid
            content={content}
            loading={loading && !pagination.hasMore} // Don't show loading when appending
            emptyStateConfig={{
              title: 'No content found',
              description: 'Try adjusting your filters or search terms',
              actionLabel: 'Clear Filters',
              onAction: handleClearFilters,
            }}
          />

          {/* Load More Button */}
          {content.length > 0 && (
            <div className="flex justify-center pt-4
                            sm:pt-6">
              <LoadMoreButton
                onClick={handleLoadMore}
                loading={loading && pagination.hasMore}
                currentCount={content.length}
                totalCount={pagination.total}
                hasMore={pagination.hasMore}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
