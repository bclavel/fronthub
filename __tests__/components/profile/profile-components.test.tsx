/**
 * Profile Components Tests
 * Tests for AvatarBadge, ProfileDisplay, and Navbar components
 */

import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { AvatarBadge } from '@/components/profile/AvatarBadge';
import { ProfileDisplay } from '@/components/profile/ProfileDisplay';
import { Navbar } from '@/components/nav/Navbar';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { signOut } from 'next-auth/react';

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
  usePathname: () => '/',
}));

// Mock NextAuth
jest.mock('next-auth/react', () => ({
  signOut: jest.fn(),
  useSession: jest.fn(),
}));

// Mock useCurrentUser hook
jest.mock('@/hooks/useCurrentUser');

describe('Profile Components', () => {
  describe('AvatarBadge', () => {
    it('renders avatar badge with initials', () => {
      render(<AvatarBadge initial="BC" />);
      expect(screen.getByText('BC')).toBeInTheDocument();
    });

    it('renders avatar badge with correct size classes', () => {
      const { container } = render(<AvatarBadge initial="BC" size="lg" />);
      const avatar = container.querySelector('[class*="h-24"]');
      expect(avatar).toBeInTheDocument();
    });

    it('converts initials to uppercase', () => {
      render(<AvatarBadge initial="bc" />);
      expect(screen.getByText('BC')).toBeInTheDocument();
    });
  });

  describe('ProfileDisplay', () => {
    const mockUser = {
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      avatar: 'JD',
      createdAt: new Date('2025-01-15'),
    };

    it('displays user email correctly', () => {
      render(<ProfileDisplay user={mockUser} />);
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });

    it('displays user firstName when provided', () => {
      render(<ProfileDisplay user={mockUser} />);
      expect(screen.getByText('John')).toBeInTheDocument();
    });

    it('displays user lastName when provided', () => {
      render(<ProfileDisplay user={mockUser} />);
      expect(screen.getByText('Doe')).toBeInTheDocument();
    });

    it('renders avatar initial badge', () => {
      render(<ProfileDisplay user={mockUser} />);
      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('formats and displays creation date', () => {
      render(<ProfileDisplay user={mockUser} />);
      // Date format: "Month Day, Year"
      expect(screen.getByText(/January 15, 2025/)).toBeInTheDocument();
    });

    it('does not display firstName field when not provided', () => {
      const userWithoutFirstName = { ...mockUser, firstName: undefined };
      render(<ProfileDisplay user={userWithoutFirstName} />);
      expect(screen.queryByText('First Name')).not.toBeInTheDocument();
    });
  });

  describe('Navbar', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('displays avatar initial in navigation', () => {
      (useCurrentUser as jest.Mock).mockReturnValue({
        user: {
          email: 'test@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
        },
        loading: false,
        authenticated: true,
      });

      render(<Navbar />);
      expect(screen.getByText('JS')).toBeInTheDocument();
    });

    it('displays user name in navigation menu', () => {
      (useCurrentUser as jest.Mock).mockReturnValue({
        user: {
          email: 'test@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
        },
        loading: false,
        authenticated: true,
      });

      render(<Navbar />);
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });

    it('calls signOut when sign out button is clicked', async () => {
      const user = userEvent.setup();
      (useCurrentUser as jest.Mock).mockReturnValue({
        user: {
          email: 'test@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
        },
        loading: false,
        authenticated: true,
      });

      render(<Navbar />);

      // Open dropdown menu
      const menuButton = screen.getByRole('button');
      await user.click(menuButton);

      // Click sign out button
      const signOutButton = screen.getByText('Sign Out');
      await user.click(signOutButton);

      expect(signOut).toHaveBeenCalledWith({ callbackUrl: '/auth/signin' });
    });

    it('does not render navbar when user is not authenticated', () => {
      (useCurrentUser as jest.Mock).mockReturnValue({
        user: null,
        loading: false,
        authenticated: false,
      });

      const { container } = render(<Navbar />);
      expect(container.firstChild).toBeNull();
    });

    it('does not render navbar while loading', () => {
      (useCurrentUser as jest.Mock).mockReturnValue({
        user: null,
        loading: true,
        authenticated: false,
      });

      const { container } = render(<Navbar />);
      expect(container.firstChild).toBeNull();
    });
  });
});
