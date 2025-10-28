/**
 * Type definitions for Explore & Discovery System
 * Defines interfaces for filters, pagination, and API responses
 */

import { IContent } from '@/lib/models/Content';

/**
 * Explore filter state interface
 * Represents all possible filters that can be applied on the explore page
 */
export interface ExploreFilters {
  /** Search keyword for full-text search */
  search: string;

  /** Content types to filter by (presentation, pdf, link) */
  types: string[];

  /** Tags to filter by (OR logic - matches ANY selected tag) */
  tags: string[];

  /** Author ID to filter by (single author) */
  author: string | null;

  /** Start date for date range filter (ISO string) */
  dateFrom: string | null;

  /** End date for date range filter (ISO string) */
  dateTo: string | null;

  /** Sort order for results */
  sort: 'newest' | 'mostViewed' | 'mostLiked' | 'mostDownloaded';

  /** Current page number for pagination */
  page: number;
}

/**
 * Pagination metadata interface
 * Contains information about current page, total results, and pagination state
 */
export interface PaginationData {
  /** Current page number (1-indexed) */
  page: number;

  /** Number of items per page */
  limit: number;

  /** Total number of results matching filters */
  total: number;

  /** Total number of pages available */
  totalPages: number;

  /** Whether there are more results to load */
  hasMore: boolean;
}

/**
 * Explore content API response interface
 * Structure returned by GET /api/content/explore endpoint
 */
export interface ExploreContentResponse {
  /** Array of content items matching filters */
  content: IContent[];

  /** Pagination metadata */
  pagination: PaginationData;
}

/**
 * Author option interface
 * Used for author filter dropdown
 */
export interface AuthorOption {
  /** Author user ID */
  id: string;

  /** Author full name (FirstName LastName) */
  name: string;
}
