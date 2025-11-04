/**
 * UI Component Tests for File Upload Experience (Feature #9, Task 3.1)
 * Tests critical UI behaviors: validation errors display correctly
 * Limited to 2-8 focused tests per task requirements
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { FileUpload } from '@/components/FileUpload';

describe('FileUpload Component - UI Display', () => {
  /**
   * Test 1: Component renders with correct initial state
   */
  it('should render file upload button and accept attribute', () => {
    const mockOnChange = jest.fn();

    render(
      <FileUpload
        value={undefined}
        onChange={mockOnChange}
        accept=".ppt,.pptx,.pdf"
      />
    );

    // Verify Choose File button is present
    expect(screen.getByText('Choose File')).toBeInTheDocument();

    // Verify file size instructions are present
    expect(screen.getByText(/ppt, pptx, or pdf files \(max 50mb\)/i)).toBeInTheDocument();

    // Verify file input has correct accept attribute
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    expect(fileInput).toHaveAttribute('accept', '.ppt,.pptx,.pdf');
  });

  /**
   * Test 2: External validation error displays correctly
   */
  it('should display validation error when error prop is provided', () => {
    const mockOnChange = jest.fn();
    const errorMessage = 'File type must be PPT, PPTX, or PDF';

    render(
      <FileUpload
        value={undefined}
        onChange={mockOnChange}
        error={errorMessage}
        accept=".ppt,.pptx,.pdf"
      />
    );

    // Verify error message is displayed
    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(screen.getByText(errorMessage)).toBeInTheDocument();

    // Verify error has proper ARIA attributes
    expect(alert).toHaveAttribute('aria-live', 'polite');
  });

  /**
   * Test 3: Selected file displays name and size
   */
  it('should display file name and size when file is selected', () => {
    const mockOnChange = jest.fn();
    const validFile = new File(
      [new ArrayBuffer(10 * 1024 * 1024)], // 10MB
      'presentation.pdf',
      { type: 'application/pdf' }
    );

    render(
      <FileUpload
        value={validFile}
        onChange={mockOnChange}
        accept=".ppt,.pptx,.pdf"
      />
    );

    // Verify file name is displayed
    expect(screen.getByText('presentation.pdf')).toBeInTheDocument();

    // Verify file size is displayed
    expect(screen.getByText(/10 MB/)).toBeInTheDocument();

    // Verify clear button is present
    expect(screen.getByLabelText(/clear file selection/i)).toBeInTheDocument();
  });

  /**
   * Test 4: Clear button triggers onChange with undefined
   */
  it('should call onChange with undefined when clear button is clicked', () => {
    const mockOnChange = jest.fn();
    const validFile = new File(
      [new ArrayBuffer(1024)],
      'test.pdf',
      { type: 'application/pdf' }
    );

    render(
      <FileUpload
        value={validFile}
        onChange={mockOnChange}
        accept=".ppt,.pptx,.pdf"
      />
    );

    // Click clear button
    const clearButton = screen.getByLabelText(/clear file selection/i);
    fireEvent.click(clearButton);

    // Verify onChange was called with undefined
    expect(mockOnChange).toHaveBeenCalledWith(undefined);
  });

  /**
   * Test 5: Component is disabled when disabled prop is true
   */
  it('should disable file input and buttons when disabled prop is true', () => {
    const mockOnChange = jest.fn();

    render(
      <FileUpload
        value={undefined}
        onChange={mockOnChange}
        disabled={true}
        accept=".ppt,.pptx,.pdf"
      />
    );

    // Verify file input is disabled
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    expect(fileInput).toBeDisabled();

    // Verify Choose File button is disabled
    const chooseButton = screen.getByText('Choose File').closest('button');
    expect(chooseButton).toBeDisabled();
  });

  /**
   * Test 6: Clear button is disabled when component is disabled
   */
  it('should disable clear button when disabled prop is true', () => {
    const mockOnChange = jest.fn();
    const validFile = new File(
      [new ArrayBuffer(1024)],
      'test.pdf',
      { type: 'application/pdf' }
    );

    render(
      <FileUpload
        value={validFile}
        onChange={mockOnChange}
        disabled={true}
        accept=".ppt,.pptx,.pdf"
      />
    );

    // Verify clear button is disabled
    const clearButton = screen.getByLabelText(/clear file selection/i);
    expect(clearButton).toBeDisabled();
  });

  /**
   * Test 7: Multiple error states can be displayed
   */
  it('should display both validation error and help text', () => {
    const mockOnChange = jest.fn();
    const errorMessage = 'File size must not exceed 50MB';

    render(
      <FileUpload
        value={undefined}
        onChange={mockOnChange}
        error={errorMessage}
        accept=".ppt,.pptx,.pdf"
      />
    );

    // Verify error message is displayed
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(errorMessage)).toBeInTheDocument();

    // Verify help text is still displayed
    expect(screen.getByText(/ppt, pptx, or pdf files \(max 50mb\)/i)).toBeInTheDocument();
  });

  /**
   * Test 8: File input has proper accessibility attributes
   */
  it('should have proper accessibility attributes when error is present', () => {
    const mockOnChange = jest.fn();
    const errorMessage = 'Invalid file';

    render(
      <FileUpload
        value={undefined}
        onChange={mockOnChange}
        error={errorMessage}
        accept=".ppt,.pptx,.pdf"
      />
    );

    // Verify file input references error message for accessibility
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    expect(fileInput).toHaveAttribute('aria-describedby', 'file-upload-error');

    // Verify error has correct ID for aria-describedby reference
    const errorElement = screen.getByRole('alert');
    expect(errorElement).toHaveAttribute('id', 'file-upload-error');
  });
});
