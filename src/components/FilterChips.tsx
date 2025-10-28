/**
 * FilterChips Component
 * Displays active filters as dismissible badges
 * Shows type, tag, author, and date range chips with X button for removal
 */

'use client';

import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface FilterChipsProps {
  filters: {
    types: string[];
    tags: string[];
    author: { id: string; name: string } | null;
    dateFrom: string | null;
    dateTo: string | null;
  };
  onRemoveFilter: (filterKey: string, value?: any) => void;
}

/**
 * Format date to readable short format
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Capitalize first letter of string
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default function FilterChips({ filters, onRemoveFilter }: FilterChipsProps) {
  const { types, tags, author, dateFrom, dateTo } = filters;

  // Check if any filters are active
  const hasActiveFilters =
    types.length > 0 ||
    tags.length > 0 ||
    author !== null ||
    (dateFrom !== null && dateTo !== null);

  // Return null if no filters are active (empty state)
  if (!hasActiveFilters) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2"
         role="region"
         aria-label="Active filters">
      {/* Type filters */}
      {types.map((type) => (
        <Badge
          key={`type-${type}`}
          variant="secondary"
          className="flex items-center gap-1 pr-1 transition-colors
                     hover:bg-secondary/60
                     dark:hover:bg-secondary/40"
        >
          <span className="text-xs sm:text-sm">
            Type: {capitalize(type)}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-4 w-4 p-0 hover:bg-transparent"
            onClick={() => onRemoveFilter('types', type)}
            aria-label={`Remove Type: ${capitalize(type)} filter`}
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </Button>
        </Badge>
      ))}

      {/* Tag filters */}
      {tags.map((tag) => (
        <Badge
          key={`tag-${tag}`}
          variant="secondary"
          className="flex items-center gap-1 pr-1 transition-colors
                     hover:bg-secondary/60
                     dark:hover:bg-secondary/40"
        >
          <span className="text-xs sm:text-sm">
            Tag: {tag}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-4 w-4 p-0 hover:bg-transparent"
            onClick={() => onRemoveFilter('tags', tag)}
            aria-label={`Remove Tag: ${tag} filter`}
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </Button>
        </Badge>
      ))}

      {/* Author filter */}
      {author && (
        <Badge
          variant="secondary"
          className="flex items-center gap-1 pr-1 transition-colors
                     hover:bg-secondary/60
                     dark:hover:bg-secondary/40"
        >
          <span className="text-xs sm:text-sm">
            Author: {author.name}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-4 w-4 p-0 hover:bg-transparent"
            onClick={() => onRemoveFilter('author')}
            aria-label={`Remove Author: ${author.name} filter`}
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </Button>
        </Badge>
      )}

      {/* Date range filter */}
      {dateFrom && dateTo && (
        <Badge
          variant="secondary"
          className="flex items-center gap-1 pr-1 transition-colors
                     hover:bg-secondary/60
                     dark:hover:bg-secondary/40"
        >
          <span className="text-xs sm:text-sm">
            Date: {formatDate(dateFrom)} - {formatDate(dateTo)}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-4 w-4 p-0 hover:bg-transparent"
            onClick={() => onRemoveFilter('dateRange')}
            aria-label="Remove date range filter"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </Button>
        </Badge>
      )}
    </div>
  );
}
