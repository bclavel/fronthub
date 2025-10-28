/**
 * ExploreFilters Component
 * Provides comprehensive filtering UI for the explore page
 * Includes content type, tags, author, and date range filters
 */

'use client';

import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Search, X } from 'lucide-react';
import { format } from 'date-fns';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { AuthorOption } from '@/types/explore';

interface ExploreFiltersProps {
  filters: {
    types: string[];
    tags: string[];
    author: string | null;
    dateFrom: string | null;
    dateTo: string | null;
  };
  onFilterChange: (filterKey: string, value: any) => void;
  onClearFilters: () => void;
  isMobile?: boolean;
}

const CONTENT_TYPES = [
  { value: 'presentation', label: 'Presentation' },
  { value: 'pdf', label: 'PDF' },
  { value: 'link', label: 'Link' },
];

export default function ExploreFilters({
  filters,
  onFilterChange,
  onClearFilters,
  isMobile = false,
}: ExploreFiltersProps) {
  // State for tags
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [tagSearch, setTagSearch] = useState('');
  const [tagsLoading, setTagsLoading] = useState(true);

  // State for authors
  const [availableAuthors, setAvailableAuthors] = useState<AuthorOption[]>([]);
  const [authorSearch, setAuthorSearch] = useState('');
  const [authorsLoading, setAuthorsLoading] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState<AuthorOption | null>(null);

  // State for date pickers
  const [dateFromOpen, setDateFromOpen] = useState(false);
  const [dateToOpen, setDateToOpen] = useState(false);

  // Fetch available tags on mount
  useEffect(() => {
    const fetchTags = async () => {
      try {
        setTagsLoading(true);
        const response = await fetch('/api/content/tags');
        const result = await response.json();

        if (result.success && Array.isArray(result.data)) {
          setAvailableTags(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch tags:', error);
      } finally {
        setTagsLoading(false);
      }
    };

    fetchTags();
  }, []);

  // Fetch authors with search
  useEffect(() => {
    const fetchAuthors = async () => {
      try {
        setAuthorsLoading(true);
        const searchParam = authorSearch ? `?search=${encodeURIComponent(authorSearch)}` : '';
        const response = await fetch(`/api/content/authors${searchParam}`);
        const result = await response.json();

        if (result.success && Array.isArray(result.data)) {
          setAvailableAuthors(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch authors:', error);
      } finally {
        setAuthorsLoading(false);
      }
    };

    const debounce = setTimeout(fetchAuthors, 300);
    return () => clearTimeout(debounce);
  }, [authorSearch]);

  // Update selected author when filter changes
  useEffect(() => {
    if (filters.author && availableAuthors.length > 0) {
      const author = availableAuthors.find(a => a.id === filters.author);
      setSelectedAuthor(author || null);
    } else if (!filters.author) {
      setSelectedAuthor(null);
    }
  }, [filters.author, availableAuthors]);

  // Handle content type checkbox change
  const handleTypeChange = (type: string, checked: boolean) => {
    const updatedTypes = checked
      ? [...filters.types, type]
      : filters.types.filter(t => t !== type);
    onFilterChange('types', updatedTypes);
  };

  // Handle tag checkbox change
  const handleTagChange = (tag: string, checked: boolean) => {
    const updatedTags = checked
      ? [...filters.tags, tag]
      : filters.tags.filter(t => t !== tag);
    onFilterChange('tags', updatedTags);
  };

  // Handle author selection
  const handleAuthorSelect = (author: AuthorOption) => {
    setSelectedAuthor(author);
    onFilterChange('author', author.id);
    setAuthorSearch('');
  };

  // Handle author clear
  const handleAuthorClear = () => {
    setSelectedAuthor(null);
    onFilterChange('author', null);
    setAuthorSearch('');
  };

  // Handle date from selection
  const handleDateFromSelect = (date: Date | undefined) => {
    if (date) {
      onFilterChange('dateFrom', date.toISOString());
      setDateFromOpen(false);
    }
  };

  // Handle date to selection
  const handleDateToSelect = (date: Date | undefined) => {
    if (date) {
      onFilterChange('dateTo', date.toISOString());
      setDateToOpen(false);
    }
  };

  // Clear date from
  const handleDateFromClear = () => {
    onFilterChange('dateFrom', null);
  };

  // Clear date to
  const handleDateToClear = () => {
    onFilterChange('dateTo', null);
  };

  // Filter tags based on search
  const filteredTags = availableTags.filter(tag =>
    tag.toLowerCase().includes(tagSearch.toLowerCase())
  );

  // Check if any filters are active
  const hasActiveFilters =
    filters.types.length > 0 ||
    filters.tags.length > 0 ||
    filters.author !== null ||
    filters.dateFrom !== null ||
    filters.dateTo !== null;

  const content = (
    <div className="space-y-6">
      {/* Section 1: Content Type Filter */}
      <div className="space-y-3">
        <Label className="text-sm font-semibold
                         sm:text-base">
          Content Type
        </Label>
        <div className="space-y-2 sm:space-y-3">
          {CONTENT_TYPES.map((type) => (
            <div key={type.value} className="flex items-center space-x-2">
              <Checkbox
                id={`type-${type.value}`}
                checked={filters.types.includes(type.value)}
                onCheckedChange={(checked) =>
                  handleTypeChange(type.value, checked as boolean)
                }
                aria-label={`Filter by ${type.label}`}
              />
              <Label
                htmlFor={`type-${type.value}`}
                className="text-sm font-normal cursor-pointer
                           sm:text-base"
              >
                {type.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Tags Filter */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold
                           sm:text-base">
            Tags
          </Label>
          {filters.tags.length > 0 && (
            <Badge variant="secondary" className="text-xs
                                                   sm:text-sm">
              {filters.tags.length} selected
            </Badge>
          )}
        </div>

        {/* Tag search input */}
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground
                       sm:h-5 sm:w-5"
            aria-hidden="true"
          />
          <Input
            type="text"
            placeholder="Search tags..."
            value={tagSearch}
            onChange={(e) => setTagSearch(e.target.value)}
            className="pl-10
                       sm:pl-12"
            aria-label="Search tags"
          />
        </div>

        {/* Tags list */}
        <div className="max-h-48 space-y-2 overflow-y-auto
                       sm:max-h-64 sm:space-y-3">
          {tagsLoading ? (
            <p className="text-sm text-muted-foreground
                         sm:text-base">
              Loading tags...
            </p>
          ) : filteredTags.length > 0 ? (
            filteredTags.map((tag) => (
              <div key={tag} className="flex items-center space-x-2">
                <Checkbox
                  id={`tag-${tag}`}
                  checked={filters.tags.includes(tag)}
                  onCheckedChange={(checked) =>
                    handleTagChange(tag, checked as boolean)
                  }
                  aria-label={`Filter by tag ${tag}`}
                />
                <Label
                  htmlFor={`tag-${tag}`}
                  className="text-sm font-normal cursor-pointer
                             sm:text-base"
                >
                  {tag}
                </Label>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground
                         sm:text-base">
              No tags found
            </p>
          )}
        </div>
      </div>

      {/* Section 3: Author Filter */}
      <div className="space-y-3">
        <Label className="text-sm font-semibold
                         sm:text-base">
          Author
        </Label>

        {selectedAuthor ? (
          <div className="flex items-center justify-between gap-2 rounded-md border border-input bg-background p-2
                         sm:p-3">
            <span className="text-sm
                           sm:text-base">
              {selectedAuthor.name}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleAuthorClear}
              aria-label="Clear selected author"
              className="h-6 w-6 p-0
                         sm:h-8 sm:w-8"
            >
              <X className="h-4 w-4
                           sm:h-5 sm:w-5" />
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground
                           sm:h-5 sm:w-5"
                aria-hidden="true"
              />
              <Input
                type="text"
                placeholder="Search authors..."
                value={authorSearch}
                onChange={(e) => setAuthorSearch(e.target.value)}
                className="pl-10
                           sm:pl-12"
                aria-label="Search authors"
              />
            </div>

            {authorSearch && (
              <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-input bg-background p-2
                             sm:max-h-64">
                {authorsLoading ? (
                  <p className="text-sm text-muted-foreground
                               sm:text-base">
                    Loading authors...
                  </p>
                ) : availableAuthors.length > 0 ? (
                  availableAuthors.map((author) => (
                    <button
                      key={author.id}
                      onClick={() => handleAuthorSelect(author)}
                      className="w-full rounded-sm px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent
                                 sm:px-3 sm:py-2 sm:text-base"
                      aria-label={`Select author ${author.name}`}
                    >
                      {author.name}
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground
                               sm:text-base">
                    No authors found
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Section 4: Date Range Filter */}
      <div className="space-y-3">
        <Label className="text-sm font-semibold
                         sm:text-base">
          Date Range
        </Label>

        {/* From Date */}
        <div className="space-y-2">
          <Label htmlFor="date-from" className="text-xs font-normal
                                               sm:text-sm">
            From
          </Label>
          <div className="flex gap-2">
            <Popover open={dateFromOpen} onOpenChange={setDateFromOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                  aria-label="Select from date"
                  aria-expanded={dateFromOpen}
                >
                  <CalendarIcon className="mr-2 h-4 w-4
                                         sm:h-5 sm:w-5" />
                  {filters.dateFrom ? (
                    <span className="text-sm
                                   sm:text-base">
                      {format(new Date(filters.dateFrom), 'PPP')}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground
                                   sm:text-base">
                      Select date
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
                  onSelect={handleDateFromSelect}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            {filters.dateFrom && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDateFromClear}
                aria-label="Clear from date"
                className="h-10 w-10 p-0
                           sm:h-11 sm:w-11"
              >
                <X className="h-4 w-4
                             sm:h-5 sm:w-5" />
              </Button>
            )}
          </div>
        </div>

        {/* To Date */}
        <div className="space-y-2">
          <Label htmlFor="date-to" className="text-xs font-normal
                                             sm:text-sm">
            To
          </Label>
          <div className="flex gap-2">
            <Popover open={dateToOpen} onOpenChange={setDateToOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                  aria-label="Select to date"
                  aria-expanded={dateToOpen}
                >
                  <CalendarIcon className="mr-2 h-4 w-4
                                         sm:h-5 sm:w-5" />
                  {filters.dateTo ? (
                    <span className="text-sm
                                   sm:text-base">
                      {format(new Date(filters.dateTo), 'PPP')}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground
                                   sm:text-base">
                      Select date
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.dateTo ? new Date(filters.dateTo) : undefined}
                  onSelect={handleDateToSelect}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            {filters.dateTo && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDateToClear}
                aria-label="Clear to date"
                className="h-10 w-10 p-0
                           sm:h-11 sm:w-11"
              >
                <X className="h-4 w-4
                             sm:h-5 sm:w-5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Clear All Filters Button */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          onClick={onClearFilters}
          className="w-full"
          aria-label="Clear all filters"
        >
          <X className="mr-2 h-4 w-4
                       sm:h-5 sm:w-5" />
          Clear All Filters
        </Button>
      )}
    </div>
  );

  // On desktop, wrap in Card
  if (!isMobile) {
    return (
      <Card className="w-[300px]">
        <CardHeader>
          <CardTitle className="text-lg
                               sm:text-xl">
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>{content}</CardContent>
      </Card>
    );
  }

  // On mobile, return content without Card (will be wrapped in Sheet by parent)
  return content;
}
