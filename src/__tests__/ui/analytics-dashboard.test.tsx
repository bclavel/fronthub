/**
 * Analytics Dashboard UI Tests
 * Tests for admin analytics dashboard components and interactions
 */

import { render, screen } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import userEvent from '@testing-library/user-event';
import { AnalyticsDashboard } from '@/components/admin/AnalyticsDashboard';
import { MetricCard } from '@/components/admin/MetricCard';
import { MonthlyTrendsChart } from '@/components/admin/MonthlyTrendsChart';
import { FileText } from 'lucide-react';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

// Mock Recharts to avoid canvas rendering issues in tests
jest.mock('recharts', () => {
  const OriginalModule = jest.requireActual('recharts');
  return {
    ...OriginalModule,
    ResponsiveContainer: ({ children }: any) => (
      <div data-testid="responsive-container">{children}</div>
    ),
  };
});

describe('Analytics Dashboard UI Components', () => {
  const mockAnalyticsData = {
    overview: {
      totalContent: 150,
      activeUsers: 45,
    },
    popularTags: [
      { tag: 'javascript', count: 32 },
      { tag: 'react', count: 28 },
      { tag: 'typescript', count: 25 },
    ],
    monthlyTrends: [
      { month: '2024-01', count: 12 },
      { month: '2024-02', count: 15 },
      { month: '2024-03', count: 18 },
    ],
    mostDownloaded: {
      last30Days: [
        {
          _id: '1',
          title: 'React Basics',
          downloadCount: 50,
          author: { firstName: 'John', lastName: 'Doe' },
        },
      ],
      last90Days: [
        {
          _id: '2',
          title: 'TypeScript Guide',
          downloadCount: 120,
          author: { firstName: 'Jane', lastName: 'Smith' },
        },
      ],
      allTime: [
        {
          _id: '3',
          title: 'JavaScript Essentials',
          downloadCount: 200,
          author: { firstName: 'Bob', lastName: 'Wilson' },
        },
      ],
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Test 1: Dashboard renders all main sections
   */
  test('renders all analytics dashboard sections', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />);

    // Check overview section
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Total Content')).toBeInTheDocument();
    expect(screen.getByText('Active Users')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();

    // Check popular tags section
    expect(screen.getByText('Popular Tags')).toBeInTheDocument();
    // Use getAllByText since "javascript" appears in both tag and downloads
    const javascriptElements = screen.getAllByText(/javascript/i);
    expect(javascriptElements.length).toBeGreaterThan(0);
    expect(screen.getByText(/react \(28\)/i)).toBeInTheDocument();

    // Check monthly trends section
    expect(screen.getByText('Monthly Submission Trends')).toBeInTheDocument();

    // Check most downloaded section
    expect(screen.getByText('Most Downloaded Content')).toBeInTheDocument();
  });

  /**
   * Test 2: Popular tag click navigates to explore page
   */
  test('clicking a tag navigates to explore page with tag filter', async () => {
    const mockPush = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });

    const user = userEvent.setup();
    render(<AnalyticsDashboard data={mockAnalyticsData} />);

    // Find and click the javascript tag button
    const javascriptTag = screen.getByRole('button', { name: /javascript/i });
    await user.click(javascriptTag);

    // Verify navigation was called with correct URL
    expect(mockPush).toHaveBeenCalledWith('/explore?tags=javascript');
  });

  /**
   * Test 3: Downloads section displays correct default data (All Time)
   */
  test('downloads section displays all time data by default', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />);

    // Verify "All Time" data is displayed by default
    expect(screen.getByText('JavaScript Essentials')).toBeInTheDocument();
    expect(screen.getByText('Bob Wilson')).toBeInTheDocument();
    expect(screen.getByText('200')).toBeInTheDocument();
  });

  /**
   * Test 4: MetricCard displays values correctly
   */
  test('MetricCard displays title, value, and icon', () => {
    render(
      <MetricCard
        title="Total Content"
        value={150}
        icon={FileText}
        description="All published items"
      />
    );

    expect(screen.getByText('Total Content')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('All published items')).toBeInTheDocument();
  });

  /**
   * Test 5: MonthlyTrendsChart renders with data
   */
  test('MonthlyTrendsChart renders chart with monthly data', () => {
    const chartData = [
      { month: '2024-01', count: 12 },
      { month: '2024-02', count: 15 },
      { month: '2024-03', count: 18 },
    ];

    render(<MonthlyTrendsChart data={chartData} />);

    expect(screen.getByText('Monthly Submission Trends')).toBeInTheDocument();
    expect(screen.getByText(/last 12 months/i)).toBeInTheDocument();
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });

  /**
   * Test 6: Empty tags state displays message
   */
  test('displays empty tags message when no tags available', () => {
    const emptyTagsData = {
      ...mockAnalyticsData,
      popularTags: [],
    };

    render(<AnalyticsDashboard data={emptyTagsData} />);

    expect(screen.getByText(/no tags found/i)).toBeInTheDocument();
  });
});
