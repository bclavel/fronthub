/**
 * ExploreFilters Component Tests
 * Tests filter UI rendering and interactions
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExploreFilters from '@/components/ExploreFilters';
import { AuthorOption } from '@/types/explore';

// Mock fetch API for tags and authors
global.fetch = jest.fn();

const mockFilters = {
  types: [],
  tags: [],
  author: null,
  dateFrom: null,
  dateTo: null,
};

const mockOnFilterChange = jest.fn();
const mockOnClearFilters = jest.fn();

describe('ExploreFilters Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: [] }),
    });
  });

  // Test 1: Component renders all filter sections
  it('renders all four filter sections', () => {
    render(
      <ExploreFilters
        filters={mockFilters}
        onFilterChange={mockOnFilterChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    expect(screen.getByText('Content Type')).toBeInTheDocument();
    expect(screen.getByText('Tags')).toBeInTheDocument();
    expect(screen.getByText('Author')).toBeInTheDocument();
    expect(screen.getByText('Date Range')).toBeInTheDocument();
  });

  // Test 2: Content type checkboxes work with multi-select
  it('allows multi-select for content types', async () => {
    const user = userEvent.setup();

    render(
      <ExploreFilters
        filters={mockFilters}
        onFilterChange={mockOnFilterChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const presentationCheckbox = screen.getByRole('checkbox', { name: /presentation/i });
    const pdfCheckbox = screen.getByRole('checkbox', { name: /pdf/i });

    await user.click(presentationCheckbox);
    expect(mockOnFilterChange).toHaveBeenCalledWith('types', ['presentation']);

    await user.click(pdfCheckbox);
    expect(mockOnFilterChange).toHaveBeenCalledWith('types', ['pdf']);
  });

  // Test 3: Tag filter multi-select interaction
  it('handles tag multi-select with search', async () => {
    const mockTags = ['React', 'TypeScript', 'JavaScript'];
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: mockTags }),
    });

    const user = userEvent.setup();

    render(
      <ExploreFilters
        filters={mockFilters}
        onFilterChange={mockOnFilterChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    // Wait for tags to load
    await waitFor(() => {
      expect(screen.getByText('React')).toBeInTheDocument();
    });

    const reactCheckbox = screen.getByRole('checkbox', { name: /react/i });
    await user.click(reactCheckbox);

    expect(mockOnFilterChange).toHaveBeenCalledWith('tags', ['React']);
  });

  // Test 4: Author dropdown with search functionality
  it('allows searching and selecting an author', async () => {
    const mockAuthors: AuthorOption[] = [
      { id: '1', name: 'John Doe' },
      { id: '2', name: 'Jane Smith' },
    ];

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: [] }),
    }).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: mockAuthors }),
    });

    const user = userEvent.setup();

    render(
      <ExploreFilters
        filters={mockFilters}
        onFilterChange={mockOnFilterChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const authorInput = screen.getByPlaceholderText(/search authors/i);
    await user.type(authorInput, 'John');

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/content/authors?search=John')
      );
    });
  });

  // Test 5: Date range picker selection
  it('allows selecting date range', async () => {
    const user = userEvent.setup();

    render(
      <ExploreFilters
        filters={mockFilters}
        onFilterChange={mockOnFilterChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    // Find and click the "From" date button
    const fromDateButton = screen.getByRole('button', { name: /select from date/i });
    await user.click(fromDateButton);

    // Popover should open with calendar
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  // Test 6: Filter changes trigger onFilterChange callback
  it('triggers onFilterChange callback with correct data', async () => {
    const user = userEvent.setup();

    render(
      <ExploreFilters
        filters={mockFilters}
        onFilterChange={mockOnFilterChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const linkCheckbox = screen.getByRole('checkbox', { name: /link/i });
    await user.click(linkCheckbox);

    expect(mockOnFilterChange).toHaveBeenCalledWith('types', ['link']);
    expect(mockOnFilterChange).toHaveBeenCalledTimes(1);
  });

  // Test 7: Clear All Filters button visibility and functionality
  it('shows Clear All Filters button when filters are active', () => {
    const activeFilters = {
      types: ['presentation'],
      tags: ['React'],
      author: null,
      dateFrom: null,
      dateTo: null,
    };

    render(
      <ExploreFilters
        filters={activeFilters}
        onFilterChange={mockOnFilterChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const clearButton = screen.getByRole('button', { name: /clear all filters/i });
    expect(clearButton).toBeInTheDocument();

    fireEvent.click(clearButton);
    expect(mockOnClearFilters).toHaveBeenCalledTimes(1);
  });

  // Test 8: Clear All Filters button hidden when no filters active
  it('hides Clear All Filters button when no filters are active', () => {
    render(
      <ExploreFilters
        filters={mockFilters}
        onFilterChange={mockOnFilterChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const clearButton = screen.queryByRole('button', { name: /clear all filters/i });
    expect(clearButton).not.toBeInTheDocument();
  });
});
