/**
 * SearchBar Component
 * Search input with icon and submit button
 * Displays result count when search is active
 */

'use client';

import { FormEvent } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  resultCount?: number;
  isSearchActive?: boolean;
}

export default function SearchBar({
  value,
  onChange,
  onSearch,
  resultCount,
  isSearchActive = false,
}: SearchBarProps) {
  /**
   * Handle form submission
   */
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="flex gap-2 w-full
                   sm:gap-3"
      >
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground
                       sm:h-5 sm:w-5"
            aria-hidden="true"
          />
          <Input
            type="text"
            placeholder="Search content..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label="Search content"
            className="pl-10 w-full
                       sm:pl-12"
          />
        </div>
        <Button
          type="submit"
          aria-label="Search"
          className="flex-shrink-0"
        >
          <span className="hidden sm:inline">Search</span>
          <Search className="h-4 w-4 sm:hidden" aria-hidden="true" />
        </Button>
      </form>

      {/* Result count display */}
      {isSearchActive && resultCount !== undefined && (
        <p className="text-sm text-muted-foreground
                     sm:text-base">
          {value ? (
            <>
              Showing <span className="font-medium">{resultCount}</span> result{resultCount !== 1 ? 's' : ''} for &apos;<span className="font-medium">{value}</span>&apos;
            </>
          ) : (
            <>
              Showing <span className="font-medium">{resultCount}</span> result{resultCount !== 1 ? 's' : ''}
            </>
          )}
        </p>
      )}
    </div>
  );
}
