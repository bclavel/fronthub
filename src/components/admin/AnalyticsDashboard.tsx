/**
 * Analytics Dashboard Client Component
 * Main dashboard component with all analytics sections
 * Manages date range filter state and handles user interactions
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MetricCard } from '@/components/admin/MetricCard';
import { MonthlyTrendsChart } from '@/components/admin/MonthlyTrendsChart';
import { FileText, Users, Tag, Download, BarChart } from 'lucide-react';
import Link from 'next/link';

interface ContentItem {
  _id: string;
  title: string;
  downloadCount: number;
  author: {
    firstName: string;
    lastName: string;
  };
}

interface AnalyticsDashboardProps {
  data: {
    overview: {
      totalContent: number;
      activeUsers: number;
    };
    popularTags: Array<{
      tag: string;
      count: number;
    }>;
    monthlyTrends: Array<{
      month: string;
      count: number;
    }>;
    mostDownloaded: {
      last30Days: ContentItem[];
      last90Days: ContentItem[];
      allTime: ContentItem[];
    };
  };
}

type DateRange = 'allTime' | 'last30Days' | 'last90Days';

/**
 * Analytics Dashboard Client Component
 */
export function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
  const router = useRouter();
  const [dateRange, setDateRange] = useState<DateRange>('allTime');

  // Get downloads data based on selected date range
  const downloadsData = data.mostDownloaded[dateRange];

  // Handle tag click - navigate to explore page with tag filter
  const handleTagClick = (tag: string) => {
    router.push(`/explore?tags=${encodeURIComponent(tag)}`);
  };

  // Get date range display label
  const getDateRangeLabel = () => {
    switch (dateRange) {
      case 'last30Days':
        return 'last 30 days';
      case 'last90Days':
        return 'last 90 days';
      default:
        return 'all time';
    }
  };

  return (
    <div className="space-y-6
                    sm:space-y-8
                    lg:space-y-10">
      {/* Overview Metrics Section */}
      <section>
        <h2 className="text-xl font-semibold mb-4 text-foreground
                       sm:text-2xl sm:mb-5
                       lg:text-3xl lg:mb-6">
          Overview
        </h2>
        <div className="grid grid-cols-1 gap-4
                        sm:gap-5
                        md:grid-cols-2
                        lg:gap-6">
          <MetricCard
            title="Total Content"
            value={data.overview.totalContent}
            icon={FileText}
            description="All published content items"
          />
          <MetricCard
            title="Active Users"
            value={data.overview.activeUsers}
            icon={Users}
            description="Users active in last 30 days"
          />
        </div>
      </section>

      {/* Popular Tags Section */}
      <section>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl
                                sm:text-2xl">
              <Tag className="h-5 w-5
                            sm:h-6 sm:w-6"
                   aria-hidden="true" />
              Popular Tags
            </CardTitle>
            <CardDescription className="text-sm
                                       sm:text-base">
              Top {data.popularTags.length} most used tags - click to explore
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.popularTags.length > 0 ? (
              <div className="flex flex-wrap gap-2
                              sm:gap-3">
                {data.popularTags.map((tagData) => (
                  <button
                    key={tagData.tag}
                    onClick={() => handleTagClick(tagData.tag)}
                    className="transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-full"
                    aria-label={`View content tagged with ${tagData.tag}`}
                  >
                    <Badge
                      variant="secondary"
                      className="cursor-pointer text-xs px-3 py-1
                               sm:text-sm sm:px-4 sm:py-1.5"
                    >
                      {tagData.tag} ({tagData.count})
                    </Badge>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Tag
                  className="h-12 w-12 text-muted-foreground mb-3
                           sm:h-16 sm:w-16"
                  aria-hidden="true"
                />
                <p className="text-sm text-muted-foreground
                            sm:text-base">
                  No tags have been used yet
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Monthly Trends Chart Section */}
      <section>
        <MonthlyTrendsChart data={data.monthlyTrends} />
      </section>

      {/* Most Downloaded Content Section */}
      <section>
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4
                            sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1.5">
                <CardTitle className="flex items-center gap-2 text-xl
                                    sm:text-2xl">
                  <Download className="h-5 w-5
                                     sm:h-6 sm:w-6"
                            aria-hidden="true" />
                  Most Downloaded Content
                </CardTitle>
                <CardDescription className="text-sm
                                           sm:text-base">
                  Top {downloadsData.length} content items by download count
                </CardDescription>
              </div>
              {/* Date Range Filter */}
              <div className="w-full
                            sm:w-48">
                <Select value={dateRange} onValueChange={(value) => setDateRange(value as DateRange)}>
                  <SelectTrigger aria-label="Select date range">
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="allTime">All Time</SelectItem>
                    <SelectItem value="last30Days">Last 30 Days</SelectItem>
                    <SelectItem value="last90Days">Last 90 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {downloadsData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-2 text-xs font-semibold text-muted-foreground
                                   sm:text-sm sm:px-4">
                        Title
                      </th>
                      <th className="text-left py-3 px-2 text-xs font-semibold text-muted-foreground
                                   sm:text-sm sm:px-4">
                        Author
                      </th>
                      <th className="text-right py-3 px-2 text-xs font-semibold text-muted-foreground
                                   sm:text-sm sm:px-4">
                        Downloads
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {downloadsData.map((item, index) => (
                      <tr
                        key={item._id}
                        className="border-b last:border-0 hover:bg-muted/50 transition-colors"
                      >
                        <td className="py-3 px-2
                                     sm:px-4">
                          <Link
                            href={`/content/${item._id}`}
                            className="text-sm font-medium text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded
                                     sm:text-base"
                          >
                            {item.title}
                          </Link>
                        </td>
                        <td className="py-3 px-2 text-xs text-muted-foreground
                                     sm:px-4 sm:text-sm">
                          {item.author.firstName} {item.author.lastName}
                        </td>
                        <td className="py-3 px-2 text-right text-xs font-medium
                                     sm:px-4 sm:text-sm">
                          {item.downloadCount.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <BarChart
                  className="h-12 w-12 text-muted-foreground mb-3
                           sm:h-16 sm:w-16"
                  aria-hidden="true"
                />
                <p className="text-sm text-muted-foreground font-medium mb-1
                            sm:text-base">
                  No data available for the {getDateRangeLabel()}
                </p>
                <p className="text-xs text-muted-foreground
                            sm:text-sm">
                  Try selecting a different time period
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
