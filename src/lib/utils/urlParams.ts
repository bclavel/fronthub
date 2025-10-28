/**
 * URL parameter utilities for explore page
 * Functions to parse and build URL query strings for filter state management
 */

import { ExploreFilters } from '@/types/explore';

/**
 * Generic search params interface for compatibility with Next.js and standard URLSearchParams
 */
interface SearchParams {
  get(key: string): string | null;
}

/**
 * Parse URL search parameters into ExploreFilters object
 * Converts comma-separated strings to arrays and handles optional parameters
 * @param searchParams - URLSearchParams or Next.js searchParams object
 * @returns ExploreFilters object with parsed values
 */
export function parseExploreFilters(searchParams: SearchParams): ExploreFilters {
  const search = searchParams.get('search') || '';
  const typesParam = searchParams.get('types');
  const tagsParam = searchParams.get('tags');
  const author = searchParams.get('author');
  const dateFrom = searchParams.get('dateFrom');
  const dateTo = searchParams.get('dateTo');
  const sort = searchParams.get('sort') || 'newest';
  const pageParam = searchParams.get('page');

  return {
    search,
    types: typesParam ? typesParam.split(',').filter(Boolean) : [],
    tags: tagsParam ? tagsParam.split(',').filter(Boolean) : [],
    author: author || null,
    dateFrom: dateFrom || null,
    dateTo: dateTo || null,
    sort: sort as ExploreFilters['sort'],
    page: pageParam ? parseInt(pageParam, 10) : 1,
  };
}

/**
 * Build URL query string from ExploreFilters object
 * Converts arrays to comma-separated strings and omits empty/default values
 * @param filters - ExploreFilters object with current filter state
 * @returns URL query string (without leading ?)
 */
export function buildExploreUrl(filters: ExploreFilters): string {
  const params = new URLSearchParams();

  // Add search parameter
  if (filters.search) {
    params.set('search', filters.search);
  }

  // Add types parameter (comma-separated)
  if (filters.types && filters.types.length > 0) {
    params.set('types', filters.types.join(','));
  }

  // Add tags parameter (comma-separated)
  if (filters.tags && filters.tags.length > 0) {
    params.set('tags', filters.tags.join(','));
  }

  // Add author parameter
  if (filters.author) {
    params.set('author', filters.author);
  }

  // Add date range parameters
  if (filters.dateFrom) {
    params.set('dateFrom', filters.dateFrom);
  }

  if (filters.dateTo) {
    params.set('dateTo', filters.dateTo);
  }

  // Add sort parameter (only if not default)
  if (filters.sort && filters.sort !== 'newest') {
    params.set('sort', filters.sort);
  }

  // Add page parameter (only if not first page)
  if (filters.page && filters.page > 1) {
    params.set('page', filters.page.toString());
  }

  return params.toString();
}
