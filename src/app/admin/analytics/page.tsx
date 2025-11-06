/**
 * Analytics Dashboard Page
 * Server component that fetches analytics data and passes to client component
 * Verifies admin role and handles data fetching with loading/error states
 */

import { Metadata } from 'next';
import { getCurrentUser } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { AnalyticsDashboard } from '@/components/admin/AnalyticsDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Analytics Dashboard - FrontHub Admin',
  description: 'Platform analytics and insights for administrators',
};

/**
 * Fetch analytics data from API
 */
async function fetchAnalyticsData() {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const url = `${baseUrl}/api/admin/analytics`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store', // Always fetch fresh data
    });

    if (!response.ok) {
      console.error('Failed to fetch analytics data:', response.statusText);
      throw new Error('Failed to fetch analytics data');
    }

    const result = await response.json();

    if (result.success && result.data) {
      return result.data;
    }

    throw new Error('Invalid response format');
  } catch (error) {
    console.error('Error fetching analytics data:', error);
    throw error;
  }
}

/**
 * Analytics Dashboard Server Component
 */
export default async function AnalyticsPage() {
  // Verify admin role (layout already checks, but double-check for security)
  const user = await getCurrentUser();

  if (!user || user.role !== 'admin') {
    redirect('/?error=forbidden');
  }

  // Fetch analytics data
  let analyticsData;
  try {
    analyticsData = await fetchAnalyticsData();
  } catch (error) {
    // Return error state
    return (
      <div className="container mx-auto max-w-7xl">
        <Card className="border-destructive">
          <CardHeader>
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-destructive
                                   sm:h-10 sm:w-10"
                         aria-hidden="true" />
              <div>
                <CardTitle className="text-xl text-destructive
                                    sm:text-2xl">
                  Failed to Load Analytics
                </CardTitle>
                <CardDescription className="text-sm
                                           sm:text-base">
                  Unable to fetch analytics data. Please try refreshing the page.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground
                        sm:text-base">
              If the problem persists, please contact support.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Render dashboard with data
  return (
    <div className="container mx-auto max-w-7xl">
      <AnalyticsDashboard data={analyticsData} />
    </div>
  );
}
