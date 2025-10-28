/**
 * Tests for Explore Page
 * Focused tests for page rendering, URL state management, and filter integration
 */

import { render, screen, waitFor } from '@testing-library/react';
import { useRouter, useSearchParams } from 'next/navigation';
import ExplorePage from '../page';

// Mock Next.js navigation hooks
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

// Mock child components
jest.mock('@/components/ExplorePageClient', () => {
  return function MockExplorePageClient({ initialContent, initialFilters, initialPagination }: any) {
    return (
      <div data-testid="explore-page-client">
        <div data-testid="initial-content">{JSON.stringify(initialContent)}</div>
        <div data-testid="initial-filters">{JSON.stringify(initialFilters)}</div>
        <div data-testid="initial-pagination">{JSON.stringify(initialPagination)}</div>
      </div>
    );
  };
});

// Mock authentication
jest.mock('@/lib/auth/session', () => ({
  getCurrentUser: jest.fn(),
}));

// Mock AuthPrompt component
jest.mock('@/components/AuthPrompt', () => ({
  AuthPrompt: () => <div data-testid="auth-prompt">Please sign in</div>,
}));

describe('ExplorePage', () => {
  const mockPush = jest.fn();
  const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
  const mockUseSearchParams = useSearchParams as jest.MockedFunction<typeof useSearchParams>;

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
  });

  describe('Authentication', () => {
    it('should show AuthPrompt when user is not authenticated', async () => {
      const { getCurrentUser } = require('@/lib/auth/session');
      getCurrentUser.mockResolvedValue(null);

      render(await ExplorePage({ searchParams: {} }));

      expect(screen.getByTestId('auth-prompt')).toBeInTheDocument();
      expect(screen.queryByTestId('explore-page-client')).not.toBeInTheDocument();
    });

    it('should render explore content when user is authenticated', async () => {
      const { getCurrentUser } = require('@/lib/auth/session');
      getCurrentUser.mockResolvedValue({ id: 'user123', email: 'test@example.com' });

      // Mock fetch for initial content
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

      render(await ExplorePage({ searchParams: {} }));

      await waitFor(() => {
        expect(screen.getByTestId('explore-page-client')).toBeInTheDocument();
      });
    });
  });

  describe('Initial Content Load', () => {
    beforeEach(() => {
      const { getCurrentUser } = require('@/lib/auth/session');
      getCurrentUser.mockResolvedValue({ id: 'user123', email: 'test@example.com' });
    });

    it('should fetch and display initial content', async () => {
      const mockContent = [
        {
          _id: '1',
          title: 'Test Content',
          type: 'presentation',
          author: { firstName: 'John', lastName: 'Doe' },
        },
      ];

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: mockContent,
            pagination: {
              page: 1,
              limit: 12,
              total: 1,
              totalPages: 1,
              hasMore: false,
            },
          },
        }),
      });

      render(await ExplorePage({ searchParams: {} }));

      await waitFor(() => {
        const contentElement = screen.getByTestId('initial-content');
        expect(contentElement).toBeInTheDocument();
        expect(contentElement.textContent).toContain('Test Content');
      });
    });
  });

  describe('URL Parameter Parsing', () => {
    beforeEach(() => {
      const { getCurrentUser } = require('@/lib/auth/session');
      getCurrentUser.mockResolvedValue({ id: 'user123', email: 'test@example.com' });
    });

    it('should parse URL search parameters on page load', async () => {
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

      render(await ExplorePage({
        searchParams: {
          search: 'react',
          types: 'presentation,pdf',
          tags: 'javascript,typescript',
        }
      }));

      await waitFor(() => {
        const filtersElement = screen.getByTestId('initial-filters');
        expect(filtersElement.textContent).toContain('react');
        expect(filtersElement.textContent).toContain('presentation');
        expect(filtersElement.textContent).toContain('javascript');
      });
    });

    it('should apply URL filters to initial API call', async () => {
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

      render(await ExplorePage({
        searchParams: {
          types: 'pdf',
          sort: 'mostViewed',
        }
      }));

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('types=pdf'),
          expect.any(Object)
        );
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('sort=mostViewed'),
          expect.any(Object)
        );
      });
    });
  });

  describe('Pagination Data', () => {
    beforeEach(() => {
      const { getCurrentUser } = require('@/lib/auth/session');
      getCurrentUser.mockResolvedValue({ id: 'user123', email: 'test@example.com' });
    });

    it('should pass pagination data to client component', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            content: [],
            pagination: {
              page: 1,
              limit: 12,
              total: 42,
              totalPages: 4,
              hasMore: true,
            },
          },
        }),
      });

      render(await ExplorePage({ searchParams: {} }));

      await waitFor(() => {
        const paginationElement = screen.getByTestId('initial-pagination');
        expect(paginationElement.textContent).toContain('"total":42');
        expect(paginationElement.textContent).toContain('"hasMore":true');
      });
    });
  });
});
