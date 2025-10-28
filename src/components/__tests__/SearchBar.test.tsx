/**
 * SearchBar Component Tests
 * Tests for search functionality and result count display
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from '@/components/SearchBar';

describe('SearchBar', () => {
  const mockOnChange = jest.fn();
  const mockOnSearch = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render search input with placeholder', () => {
    render(
      <SearchBar
        value=""
        onChange={mockOnChange}
        onSearch={mockOnSearch}
      />
    );

    const input = screen.getByPlaceholderText(/Search content.../i);
    expect(input).toBeInTheDocument();
  });

  it('should render search icon', () => {
    render(
      <SearchBar
        value=""
        onChange={mockOnChange}
        onSearch={mockOnSearch}
      />
    );

    // Search icon should be present (aria-hidden)
    const searchButton = screen.getByRole('button', { name: /search/i });
    expect(searchButton).toBeInTheDocument();
  });

  it('should call onChange when typing in input', async () => {
    const user = userEvent.setup();
    render(
      <SearchBar
        value=""
        onChange={mockOnChange}
        onSearch={mockOnSearch}
      />
    );

    const input = screen.getByPlaceholderText(/Search content.../i);
    await user.type(input, 'React');

    expect(mockOnChange).toHaveBeenCalledTimes(5); // Called for each character
  });

  it('should call onSearch when form is submitted', async () => {
    const user = userEvent.setup();
    render(
      <SearchBar
        value="React"
        onChange={mockOnChange}
        onSearch={mockOnSearch}
      />
    );

    const form = screen.getByRole('search');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(mockOnSearch).toHaveBeenCalledTimes(1);
  });

  it('should call onSearch when Enter key is pressed', async () => {
    const user = userEvent.setup();
    render(
      <SearchBar
        value="React"
        onChange={mockOnChange}
        onSearch={mockOnSearch}
      />
    );

    const input = screen.getByPlaceholderText(/Search content.../i);
    await user.type(input, '{Enter}');

    expect(mockOnSearch).toHaveBeenCalled();
  });

  it('should display result count when search is active', () => {
    render(
      <SearchBar
        value="React"
        onChange={mockOnChange}
        onSearch={mockOnSearch}
        resultCount={42}
        isSearchActive={true}
      />
    );

    // Use getByText with function matcher for text across multiple elements
    expect(screen.getByText((content, element) => {
      return element?.textContent === "Showing 42 results for 'React'";
    })).toBeInTheDocument();
  });

  it('should display result count with search keyword', () => {
    render(
      <SearchBar
        value="React"
        onChange={mockOnChange}
        onSearch={mockOnSearch}
        resultCount={42}
        isSearchActive={true}
      />
    );

    // Check for individual parts of the result count text
    expect(screen.getByText(/Showing/i)).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it('should not display result count when search is not active', () => {
    render(
      <SearchBar
        value=""
        onChange={mockOnChange}
        onSearch={mockOnSearch}
        resultCount={42}
        isSearchActive={false}
      />
    );

    expect(screen.queryByText(/Showing/i)).not.toBeInTheDocument();
  });

  it('should not display result count when resultCount is not provided', () => {
    render(
      <SearchBar
        value="React"
        onChange={mockOnChange}
        onSearch={mockOnSearch}
        isSearchActive={true}
      />
    );

    expect(screen.queryByText(/Showing/i)).not.toBeInTheDocument();
  });
});
