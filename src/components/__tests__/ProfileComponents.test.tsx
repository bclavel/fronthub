/**
 * Profile Components Tests
 * Tests for ProfileHeader, ContentList, and profile-related components
 * Limited to 2-8 focused tests for critical behaviors
 */

import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProfileHeader from '@/components/ProfileHeader';
import ContentList from '@/components/ContentList';
import ContentActionButtons from '@/components/ContentActionButtons';

// Mock Next.js Link component
jest.mock('next/link', () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
});

// Mock Next.js useRouter
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    refresh: jest.fn(),
  })),
}));

describe('Profile Components', () => {
  /**
   * Test 1: ProfileHeader renders user data correctly
   */
  test('ProfileHeader displays user information correctly', () => {
    const userData = {
      firstName: 'John',
      lastName: 'Doe',
      createdAt: new Date('2024-01-15'),
      contentCount: 5,
    };

    render(<ProfileHeader user={userData} />);

    // Check if full name is displayed
    expect(screen.getByText('John Doe')).toBeInTheDocument();

    // Check if content count is displayed
    expect(screen.getByText(/5/)).toBeInTheDocument();
    expect(screen.getByText(/Content/)).toBeInTheDocument();

    // Check if join date is displayed
    expect(screen.getByText(/Joined/)).toBeInTheDocument();
  });

  /**
   * Test 2: ContentList displays content in list view
   */
  test('ContentList renders content items in list format', () => {
    const mockContent = [
      {
        _id: '1',
        title: 'Test Content 1',
        description: 'Test description',
        type: 'presentation' as const,
        tags: ['react', 'nextjs'],
        submittedAt: new Date('2024-01-20'),
        author: {
          id: 'author1',
          firstName: 'Jane',
          lastName: 'Smith',
        },
        viewCount: 10,
        likeCount: 5,
      },
    ];

    render(<ContentList content={mockContent} isOwner={false} />);

    // Check if content title is displayed
    expect(screen.getByText('Test Content 1')).toBeInTheDocument();

    // Check if content description is displayed
    expect(screen.getByText('Test description')).toBeInTheDocument();
  });

  /**
   * Test 3: ContentList shows EmptyState when no content
   */
  test('ContentList displays EmptyState when content array is empty', () => {
    render(<ContentList content={[]} isOwner={false} />);

    // Check if empty state is displayed
    expect(screen.getByText(/No content/i)).toBeInTheDocument();
  });

  /**
   * Test 4: Edit/delete buttons only visible to owner
   */
  test('ContentActionButtons only render when isOwner is true', () => {
    const mockContentId = 'content123';

    // Render when isOwner is false
    const { container: containerNotOwner } = render(
      <ContentActionButtons contentId={mockContentId} isOwner={false} />
    );
    expect(containerNotOwner).toBeEmptyDOMElement();

    // Render when isOwner is true
    const { container: containerOwner } = render(
      <ContentActionButtons contentId={mockContentId} isOwner={true} />
    );
    expect(containerOwner).not.toBeEmptyDOMElement();
  });

  /**
   * Test 5: Author name links to profile in ContentList
   */
  test('Author name in content links to profile page', () => {
    const mockContent = [
      {
        _id: '1',
        title: 'Test Content',
        description: 'Description',
        type: 'pdf' as const,
        tags: [],
        submittedAt: new Date(),
        author: {
          id: 'author123',
          firstName: 'Bob',
          lastName: 'Johnson',
        },
        viewCount: 0,
        likeCount: 0,
      },
    ];

    render(<ContentList content={mockContent} isOwner={false} />);

    // Check if author link exists and points to correct profile
    const authorLink = screen.getByRole('link', { name: /Bob Johnson/i });
    expect(authorLink).toHaveAttribute('href', '/profile/author123');
  });
});
