/**
 * LoadMoreButton Component Tests
 * Tests button functionality, loading states, and result counter
 */

import { render, screen, fireEvent } from '@testing-library/react';
import LoadMoreButton from '@/components/LoadMoreButton';

describe('LoadMoreButton', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    mockOnClick.mockClear();
  });

  it('triggers onClick callback when clicked', () => {
    render(
      <LoadMoreButton
        onClick={mockOnClick}
        loading={false}
        currentCount={10}
        totalCount={50}
        hasMore={true}
      />
    );

    const button = screen.getByRole('button', { name: /load more content/i });
    fireEvent.click(button);

    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading spinner when loading', () => {
    render(
      <LoadMoreButton
        onClick={mockOnClick}
        loading={true}
        currentCount={10}
        totalCount={50}
        hasMore={true}
      />
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();

    // Check for Loader2 icon (svg element)
    const button = screen.getByRole('button', { name: /load more content/i });
    const svg = button.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveClass('animate-spin');
  });

  it('is disabled when hasMore is false', () => {
    render(
      <LoadMoreButton
        onClick={mockOnClick}
        loading={false}
        currentCount={50}
        totalCount={50}
        hasMore={false}
      />
    );

    expect(screen.getByText('No more results')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('is disabled when loading', () => {
    render(
      <LoadMoreButton
        onClick={mockOnClick}
        loading={true}
        currentCount={10}
        totalCount={50}
        hasMore={true}
      />
    );

    const button = screen.getByRole('button', { name: /load more content/i });
    expect(button).toBeDisabled();
  });

  it('displays correct result counter', () => {
    render(
      <LoadMoreButton
        onClick={mockOnClick}
        loading={false}
        currentCount={12}
        totalCount={42}
        hasMore={true}
      />
    );

    expect(screen.getByText('Showing 12 of 42 results')).toBeInTheDocument();
  });

  it('shows "Load More" text when not loading', () => {
    render(
      <LoadMoreButton
        onClick={mockOnClick}
        loading={false}
        currentCount={10}
        totalCount={50}
        hasMore={true}
      />
    );

    expect(screen.getByText('Load More')).toBeInTheDocument();
  });

  it('has proper aria attributes', () => {
    render(
      <LoadMoreButton
        onClick={mockOnClick}
        loading={true}
        currentCount={10}
        totalCount={50}
        hasMore={true}
      />
    );

    const button = screen.getByRole('button', { name: /load more content/i });
    expect(button).toHaveAttribute('aria-label', 'Load more content');
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});
