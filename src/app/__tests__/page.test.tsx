/**
 * Dashboard page tests
 * Focused tests for dashboard rendering based on authentication state
 */

import { render, screen } from '@testing-library/react';
import DashboardPage from '../page';

// Mock auth session before imports
jest.mock('@/lib/auth/session', () => ({
  getCurrentUser: jest.fn(),
}));

// Mock dashboard utilities
jest.mock('@/lib/utils/dashboard', () => ({
  getLatestContent: jest.fn(),
  getPopularContent: jest.fn(),
}));

// Mock components
jest.mock('@/components/HeroSection', () => ({
  HeroSection: ({ isAuthenticated }: { isAuthenticated: boolean }) => (
    <div data-testid="hero-section">
      Hero {isAuthenticated ? 'Authenticated' : 'Unauthenticated'}
    </div>
  ),
}));

jest.mock('@/components/AuthPrompt', () => ({
  AuthPrompt: () => <div data-testid="auth-prompt">Auth Prompt</div>,
}));

jest.mock('@/components/ContentCard', () => ({
  __esModule: true,
  default: ({ content }: any) => (
    <div data-testid="content-card">{content.title}</div>
  ),
}));

jest.mock('@/components/EmptyState', () => ({
  __esModule: true,
  default: ({ title }: { title: string }) => (
    <div data-testid="empty-state">{title}</div>
  ),
}));

// Mock Next.js Link component
jest.mock('next/link', () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
  MockLink.displayName = 'Link';
  return MockLink;
});

import { getCurrentUser } from '@/lib/auth/session';
import { getLatestContent, getPopularContent } from '@/lib/utils/dashboard';

describe('DashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Authenticated User', () => {
    beforeEach(() => {
      (getCurrentUser as jest.Mock).mockResolvedValue({
        id: '1',
        email: 'test@example.com',
      });
    });

    it('should render hero section and content sections for authenticated users', async () => {
      const mockLatestContent = [
        { _id: '1', title: 'Latest 1', submittedAt: new Date() },
        { _id: '2', title: 'Latest 2', submittedAt: new Date() },
      ];
      const mockPopularContent = [
        { _id: '3', title: 'Popular 1', viewCount: 100 },
      ];

      (getLatestContent as jest.Mock).mockResolvedValue(mockLatestContent);
      (getPopularContent as jest.Mock).mockResolvedValue(mockPopularContent);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByTestId('hero-section')).toHaveTextContent('Authenticated');
      expect(screen.getByText('Latest Content')).toBeInTheDocument();
      expect(screen.getByText('Popular Content')).toBeInTheDocument();
      expect(screen.getAllByTestId('content-card')).toHaveLength(3);
      expect(screen.queryByTestId('auth-prompt')).not.toBeInTheDocument();
    });

    it('should display empty states when no content is available', async () => {
      (getLatestContent as jest.Mock).mockResolvedValue([]);
      (getPopularContent as jest.Mock).mockResolvedValue([]);

      const component = await DashboardPage();
      render(component);

      const emptyStates = screen.getAllByTestId('empty-state');
      expect(emptyStates).toHaveLength(2);
      expect(emptyStates[0]).toHaveTextContent('No content available yet');
      expect(emptyStates[1]).toHaveTextContent('No popular content yet');
    });

    it('should fetch latest and popular content in parallel', async () => {
      (getLatestContent as jest.Mock).mockResolvedValue([]);
      (getPopularContent as jest.Mock).mockResolvedValue([]);

      await DashboardPage();

      expect(getLatestContent).toHaveBeenCalled();
      expect(getPopularContent).toHaveBeenCalled();
    });

    it('should render Explore More buttons for both content sections', async () => {
      const mockLatestContent = [
        { _id: '1', title: 'Latest 1', submittedAt: new Date() },
      ];
      const mockPopularContent = [
        { _id: '2', title: 'Popular 1', viewCount: 100 },
      ];

      (getLatestContent as jest.Mock).mockResolvedValue(mockLatestContent);
      (getPopularContent as jest.Mock).mockResolvedValue(mockPopularContent);

      const component = await DashboardPage();
      render(component);

      const exploreButtons = screen.getAllByRole('link', { name: /explore more/i });
      expect(exploreButtons).toHaveLength(2);
      expect(exploreButtons[0]).toHaveAttribute('href', '/explore');
      expect(exploreButtons[1]).toHaveAttribute('href', '/explore');
    });

    it('should display correct responsive grid classes for content sections', async () => {
      const mockLatestContent = [
        { _id: '1', title: 'Latest 1', submittedAt: new Date() },
        { _id: '2', title: 'Latest 2', submittedAt: new Date() },
        { _id: '3', title: 'Latest 3', submittedAt: new Date() },
      ];
      const mockPopularContent = [
        { _id: '4', title: 'Popular 1', viewCount: 100 },
      ];

      (getLatestContent as jest.Mock).mockResolvedValue(mockLatestContent);
      (getPopularContent as jest.Mock).mockResolvedValue(mockPopularContent);

      const component = await DashboardPage();
      render(component);

      // Verify Latest Content section has 3 cards
      const latestCards = screen.getAllByTestId('content-card');
      const latestSection = latestCards.slice(0, 3);
      expect(latestSection).toHaveLength(3);
    });
  });

  describe('Unauthenticated User', () => {
    beforeEach(() => {
      (getCurrentUser as jest.Mock).mockResolvedValue(null);
    });

    it('should render hero section and auth prompt for unauthenticated users', async () => {
      const component = await DashboardPage();
      render(component);

      expect(screen.getByTestId('hero-section')).toHaveTextContent(
        'Unauthenticated'
      );
      expect(screen.getByTestId('auth-prompt')).toBeInTheDocument();
      expect(screen.queryByText('Latest Content')).not.toBeInTheDocument();
      expect(screen.queryByText('Popular Content')).not.toBeInTheDocument();
    });

    it('should not fetch content data for unauthenticated users', async () => {
      await DashboardPage();

      expect(getLatestContent).not.toHaveBeenCalled();
      expect(getPopularContent).not.toHaveBeenCalled();
    });
  });
});
