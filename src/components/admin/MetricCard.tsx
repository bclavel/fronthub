/**
 * Metric Card Component
 * Displays a metric with label and value in a card format
 * Used in analytics dashboard overview section
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: number | string;
  icon?: LucideIcon;
  description?: string;
}

/**
 * MetricCard component for displaying analytics metrics
 */
export function MetricCard({ title, value, icon: Icon, description }: MetricCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium
                            sm:text-base">
          {title}
        </CardTitle>
        {Icon && (
          <Icon className="h-4 w-4 text-muted-foreground
                         sm:h-5 sm:w-5"
                aria-hidden="true" />
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold
                        sm:text-3xl
                        lg:text-4xl">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1
                       sm:text-sm">
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
