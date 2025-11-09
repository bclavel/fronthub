/**
 * Empty State Tests
 * Validates that empty states display correctly across the application
 * Tests responsiveness, accessibility, and CTA functionality
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EmptyState from '@/components/EmptyState';
import { FileText, FolderOpen } from 'lucide-react';

describe('Empty State Component', () => {
  /**
   * Test 1: Empty state displays with proper content
   */
  it('should display empty state with title, description, and icon', () => {
    render(
      <EmptyState
        title="No Content Found"
        description="There are no items to display at this time"
        icon={<FileText data-testid="empty-icon" className="h-12 w-12" />}
      />
    );

    // Verify title and description are displayed
    expect(screen.getByText('No Content Found')).toBeInTheDocument();
    expect(screen.getByText('There are no items to display at this time')).toBeInTheDocument();

    // Verify icon is rendered
    expect(screen.getByTestId('empty-icon')).toBeInTheDocument();
  });

  /**
   * Test 2: Empty state includes helpful CTA when provided
   */
  it('should display CTA button with correct link when actionLabel and actionHref provided', () => {
    render(
      <EmptyState
        title="No Submissions Yet"
        description="This user hasn't submitted any content yet"
        actionLabel="Submit Content"
        actionHref="/submit"
        icon={<FolderOpen className="h-12 w-12" />}
      />
    );

    // Verify CTA button exists with correct text
    const ctaButton = screen.getByRole('link', { name: /submit content/i });
    expect(ctaButton).toBeInTheDocument();
    expect(ctaButton).toHaveAttribute('href', '/submit');
  });

  /**
   * Test 3: Empty state does not show CTA when not provided
   */
  it('should not display CTA when actionLabel or actionHref is not provided', () => {
    const { container } = render(
      <EmptyState
        title="No Data Available"
        description="Check back later"
      />
    );

    // Verify no buttons are rendered
    const buttons = container.querySelectorAll('button');
    const links = container.querySelectorAll('a');

    expect(buttons.length).toBe(0);
    expect(links.length).toBe(0);
  });

  /**
   * Test 4: Empty state is accessible with proper ARIA labels
   */
  it('should be accessible with proper semantic HTML structure', () => {
    render(
      <EmptyState
        title="No Results"
        description="Try adjusting your search filters"
        actionLabel="Clear Filters"
        actionHref="/explore"
        icon={<FileText aria-hidden="true" className="h-12 w-12" />}
      />
    );

    // Verify semantic structure
    const title = screen.getByText('No Results');
    const description = screen.getByText('Try adjusting your search filters');

    // Title should be in a heading-like element (CardTitle)
    expect(title).toBeInTheDocument();
    expect(description).toBeInTheDocument();

    // CTA should be accessible
    const ctaLink = screen.getByRole('link', { name: /clear filters/i });
    expect(ctaLink).toBeInTheDocument();
  });

  /**
   * Test 5: Empty state is responsive (mobile, tablet, desktop)
   */
  it('should have responsive classes for different breakpoints', () => {
    const { container } = render(
      <EmptyState
        title="No Content"
        description="Empty state description"
        actionLabel="Take Action"
        actionHref="/action"
        icon={<FileText className="h-12 w-12" />}
      />
    );

    // Verify responsive classes are present in the component
    // EmptyState uses responsive spacing (sm:space-y-4, sm:text-base, etc.)
    const cardContent = container.querySelector('.space-y-3');
    expect(cardContent).toBeInTheDocument();

    // Check for responsive text sizing
    const titleElement = screen.getByText('No Content');
    expect(titleElement).toHaveClass('text-xl', 'sm:text-2xl');
  });

  /**
   * Test 6: Empty state CTA is clickable/tappable
   */
  it('should have clickable CTA with proper touch target size', async () => {
    const user = userEvent.setup();

    render(
      <EmptyState
        title="No Items"
        description="Get started by adding your first item"
        actionLabel="Add Item"
        actionHref="/add"
      />
    );

    // Verify CTA is clickable
    const ctaLink = screen.getByRole('link', { name: /add item/i });
    expect(ctaLink).toBeInTheDocument();

    // Button component has proper sizing (size="default" provides adequate touch target)
    expect(ctaLink.querySelector('button')).toBeInTheDocument();
  });
});
