/**
 * FilterChips Component Tests
 * Tests for active filter badges display and removal
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterChips from '@/components/FilterChips';

describe('FilterChips', () => {
  const mockOnRemoveFilter = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render badges for active type filters', () => {
    const filters = {
      types: ['presentation', 'pdf'],
      tags: [],
      author: null,
      dateFrom: null,
      dateTo: null,
    };

    render(<FilterChips filters={filters} onRemoveFilter={mockOnRemoveFilter} />);

    expect(screen.getByText(/Type: Presentation/i)).toBeInTheDocument();
    expect(screen.getByText(/Type: PDF/i)).toBeInTheDocument();
  });

  it('should render badges for active tag filters', () => {
    const filters = {
      types: [],
      tags: ['React', 'TypeScript'],
      author: null,
      dateFrom: null,
      dateTo: null,
    };

    render(<FilterChips filters={filters} onRemoveFilter={mockOnRemoveFilter} />);

    expect(screen.getByText(/Tag: React/i)).toBeInTheDocument();
    expect(screen.getByText(/Tag: TypeScript/i)).toBeInTheDocument();
  });

  it('should render badge for author filter', () => {
    const filters = {
      types: [],
      tags: [],
      author: { id: '123', name: 'John Doe' },
      dateFrom: null,
      dateTo: null,
    };

    render(<FilterChips filters={filters} onRemoveFilter={mockOnRemoveFilter} />);

    expect(screen.getByText(/Author: John Doe/i)).toBeInTheDocument();
  });

  it('should render badge for date range filter', () => {
    const filters = {
      types: [],
      tags: [],
      author: null,
      dateFrom: '2024-01-01',
      dateTo: '2024-12-31',
    };

    render(<FilterChips filters={filters} onRemoveFilter={mockOnRemoveFilter} />);

    // Date format will vary by locale, just check that a date badge exists
    expect(screen.getByText(/Date:/i)).toBeInTheDocument();
  });

  it('should call onRemoveFilter when X button is clicked on type chip', async () => {
    const user = userEvent.setup();
    const filters = {
      types: ['presentation'],
      tags: [],
      author: null,
      dateFrom: null,
      dateTo: null,
    };

    render(<FilterChips filters={filters} onRemoveFilter={mockOnRemoveFilter} />);

    const removeButton = screen.getByRole('button', { name: /remove type: presentation filter/i });
    await user.click(removeButton);

    expect(mockOnRemoveFilter).toHaveBeenCalledWith('types', 'presentation');
  });

  it('should call onRemoveFilter when X button is clicked on tag chip', async () => {
    const user = userEvent.setup();
    const filters = {
      types: [],
      tags: ['React'],
      author: null,
      dateFrom: null,
      dateTo: null,
    };

    render(<FilterChips filters={filters} onRemoveFilter={mockOnRemoveFilter} />);

    const removeButton = screen.getByRole('button', { name: /remove tag: react filter/i });
    await user.click(removeButton);

    expect(mockOnRemoveFilter).toHaveBeenCalledWith('tags', 'React');
  });

  it('should display nothing when no filters are active', () => {
    const filters = {
      types: [],
      tags: [],
      author: null,
      dateFrom: null,
      dateTo: null,
    };

    const { container } = render(<FilterChips filters={filters} onRemoveFilter={mockOnRemoveFilter} />);

    expect(container.firstChild).toBeNull();
  });

  it('should render multiple filter types together', () => {
    const filters = {
      types: ['presentation'],
      tags: ['React'],
      author: { id: '123', name: 'John Doe' },
      dateFrom: '2024-01-01',
      dateTo: '2024-12-31',
    };

    render(<FilterChips filters={filters} onRemoveFilter={mockOnRemoveFilter} />);

    expect(screen.getByText(/Type: Presentation/i)).toBeInTheDocument();
    expect(screen.getByText(/Tag: React/i)).toBeInTheDocument();
    expect(screen.getByText(/Author: John Doe/i)).toBeInTheDocument();
    expect(screen.getByText(/Date:/i)).toBeInTheDocument();
  });
});
