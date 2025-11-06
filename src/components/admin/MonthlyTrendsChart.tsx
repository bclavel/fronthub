/**
 * Monthly Trends Chart Component
 * Displays monthly content submission trends using Recharts
 * Shows last 12 months of data in a bar chart format
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface MonthlyTrendsChartProps {
  data: Array<{
    month: string;
    count: number;
  }>;
}

/**
 * Format month string for display (e.g., "2024-01" -> "Jan 2024")
 */
function formatMonth(month: string): string {
  const [year, monthNum] = month.split('-');
  const date = new Date(parseInt(year), parseInt(monthNum) - 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

/**
 * Monthly Trends Chart Component
 */
export function MonthlyTrendsChart({ data }: MonthlyTrendsChartProps) {
  // Transform data for chart display
  const chartData = data.map(item => ({
    month: formatMonth(item.month),
    submissions: item.count,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl
                            sm:text-2xl">
          Monthly Submission Trends
        </CardTitle>
        <CardDescription className="text-sm
                                   sm:text-base">
          Content submissions over the last 12 months
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="w-full h-[300px]
                        sm:h-[350px]
                        lg:h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 40,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="month"
                angle={-45}
                textAnchor="end"
                height={80}
                className="text-xs fill-muted-foreground
                         sm:text-sm"
              />
              <YAxis
                className="text-xs fill-muted-foreground
                         sm:text-sm"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '0.5rem',
                }}
                labelStyle={{
                  color: 'hsl(var(--foreground))',
                  fontWeight: 'bold',
                }}
              />
              <Bar
                dataKey="submissions"
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
