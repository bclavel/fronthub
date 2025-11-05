/**
 * Error Pages Tests
 * Tests that error.tsx files render error messages appropriately
 */

import { render, screen, fireEvent } from '@testing-library/react';
import GlobalError from '@/app/error';
import ExploreError from '@/app/explore/error';
import ContentDetailError from '@/app/content/[id]/error';
import SubmitError from '@/app/submit/error';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    back: jest.fn(),
    push: jest.fn(),
  }),
}));

describe('Error Pages', () => {
  const mockError = new Error('Test error message');
  const mockReset = jest.fn();

  // Suppress console.error for cleaner test output
  const originalError = console.error;
  beforeAll(() => {
    console.error = jest.fn();
  });
  afterAll(() => {
    console.error = originalError;
  });

  beforeEach(() => {
    mockReset.mockClear();
  });

  it('renders global error page with error message', () => {
    render(<GlobalError error={mockError} reset={mockReset} />);

    expect(screen.getByText('Something went wrong!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('calls reset function when Try Again button is clicked', () => {
    render(<GlobalError error={mockError} reset={mockReset} />);

    const tryAgainButton = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(tryAgainButton);

    expect(mockReset).toHaveBeenCalledTimes(1);
  });

  it('renders explore error page with contextual message', () => {
    render(<ExploreError error={mockError} reset={mockReset} />);

    expect(screen.getByText('Failed to load content')).toBeInTheDocument();
    expect(screen.getByText(/Try adjusting your filters/)).toBeInTheDocument();
  });

  it('renders content detail error page with navigation options', () => {
    render(<ContentDetailError error={mockError} reset={mockReset} />);

    expect(screen.getByText('Failed to load content')).toBeInTheDocument();
    expect(screen.getByText(/may not exist/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse content/i })).toBeInTheDocument();
  });

  it('renders submit error page with contextual message', () => {
    render(<SubmitError error={mockError} reset={mockReset} />);

    expect(screen.getByText('Failed to load submission form')).toBeInTheDocument();
    expect(screen.getByText(/check your authentication/)).toBeInTheDocument();
  });

  it('displays AlertCircle icon in error pages', () => {
    const { container } = render(<GlobalError error={mockError} reset={mockReset} />);

    // Check for icon with aria-hidden attribute
    const icon = container.querySelector('[aria-hidden="true"]');
    expect(icon).toBeInTheDocument();
  });
});
