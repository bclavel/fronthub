/**
 * TagAutocomplete Component Tests
 * Focused tests for critical tag autocomplete behaviors
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TagAutocomplete } from '@/components/TagAutocomplete';

// Mock fetch for tag suggestions
global.fetch = jest.fn();

describe('TagAutocomplete Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetches existing tags on mount', async () => {
    const mockTags = { success: true, data: ['react', 'typescript', 'nextjs'] };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockTags,
    });

    const mockOnChange = jest.fn();
    render(<TagAutocomplete value={[]} onChange={mockOnChange} />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/content/tags');
    });
  });

  it('displays selected tags as badges', () => {
    const mockOnChange = jest.fn();
    const selectedTags = ['react', 'typescript'];

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: [] }),
    });

    render(<TagAutocomplete value={selectedTags} onChange={mockOnChange} />);

    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();
  });

  it('removes tag when X button is clicked', () => {
    const mockOnChange = jest.fn();
    const selectedTags = ['react', 'typescript'];

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: [] }),
    });

    render(<TagAutocomplete value={selectedTags} onChange={mockOnChange} />);

    const removeButton = screen.getByRole('button', { name: /remove react tag/i });
    fireEvent.click(removeButton);

    expect(mockOnChange).toHaveBeenCalledWith(['typescript']);
  });

  it('shows placeholder when no tags selected', () => {
    const mockOnChange = jest.fn();

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: [] }),
    });

    render(<TagAutocomplete value={[]} onChange={mockOnChange} placeholder="Add tags..." />);

    expect(screen.getByPlaceholderText('Add tags...')).toBeInTheDocument();
  });
});
