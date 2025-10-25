/**
 * FileUpload Component Tests
 * Focused tests for critical file upload behaviors
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { FileUpload } from '@/components/FileUpload';

describe('FileUpload Component', () => {
  it('renders file upload button when no file selected', () => {
    const mockOnChange = jest.fn();
    render(<FileUpload onChange={mockOnChange} />);

    const button = screen.getByRole('button', { name: /choose file/i });
    expect(button).toBeInTheDocument();
  });

  it('displays selected file name and size', () => {
    const mockOnChange = jest.fn();
    const testFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' });

    const { rerender } = render(<FileUpload onChange={mockOnChange} />);

    // Initially no file
    expect(screen.queryByText('test.pdf')).not.toBeInTheDocument();

    // Rerender with file value
    rerender(<FileUpload value={testFile} onChange={mockOnChange} />);

    expect(screen.getByText('test.pdf')).toBeInTheDocument();
    expect(screen.getByText(/bytes/i)).toBeInTheDocument();
  });

  it('calls onChange when file is cleared', () => {
    const mockOnChange = jest.fn();
    const testFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' });

    render(<FileUpload value={testFile} onChange={mockOnChange} />);

    const clearButton = screen.getByRole('button', { name: /clear file/i });
    fireEvent.click(clearButton);

    expect(mockOnChange).toHaveBeenCalledWith(undefined);
  });

  it('displays error message when error prop is provided', () => {
    const mockOnChange = jest.fn();
    const errorMessage = 'File size exceeds 50MB';

    render(<FileUpload onChange={mockOnChange} error={errorMessage} />);

    const errorElement = screen.getByRole('alert');
    expect(errorElement).toHaveTextContent(errorMessage);
  });
});
