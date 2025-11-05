/**
 * Loading States Tests
 * Tests that loading skeletons render with proper animate-pulse classes
 */

import { render, screen } from '@testing-library/react';
import HomeLoading from '@/app/loading';
import ExploreLoading from '@/app/explore/loading';
import ProfileLoading from '@/app/profile/loading';

describe('Loading Skeletons', () => {
  it('renders homepage loading skeleton with animate-pulse classes', () => {
    const { container } = render(<HomeLoading />);

    // Check for animate-pulse classes
    const animatedElements = container.querySelectorAll('.animate-pulse');
    expect(animatedElements.length).toBeGreaterThan(0);

    // Check for bg-muted classes
    const mutedElements = container.querySelectorAll('.bg-muted');
    expect(mutedElements.length).toBeGreaterThan(0);
  });

  it('renders explore page loading skeleton with filter section', () => {
    const { container } = render(<ExploreLoading />);

    // Check for animate-pulse classes
    const animatedElements = container.querySelectorAll('.animate-pulse');
    expect(animatedElements.length).toBeGreaterThan(0);

    // Should have multiple skeleton cards for content grid
    const mutedElements = container.querySelectorAll('.bg-muted');
    expect(mutedElements.length).toBeGreaterThan(10); // Multiple fields + content cards
  });

  it('renders profile loading skeleton with proper structure', () => {
    const { container } = render(<ProfileLoading />);

    // Check for animate-pulse classes
    const animatedElements = container.querySelectorAll('.animate-pulse');
    expect(animatedElements.length).toBeGreaterThan(0);

    // Check for rounded-full class (avatar skeleton)
    const avatarElements = container.querySelectorAll('.rounded-full');
    expect(avatarElements.length).toBeGreaterThan(0);

    // Check for bg-muted classes
    const mutedElements = container.querySelectorAll('.bg-muted');
    expect(mutedElements.length).toBeGreaterThan(0);
  });

  it('uses responsive breakpoint classes', () => {
    const { container } = render(<HomeLoading />);

    // Check for responsive classes (sm:, md:, lg:)
    const html = container.innerHTML;
    expect(html).toMatch(/sm:/);
    expect(html).toMatch(/lg:/);
  });
});
