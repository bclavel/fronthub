/**
 * EmptyState Component
 * Display when no content is available
 * Shows helpful message with optional CTA button
 */

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  icon?: React.ReactNode;
}

export default function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  icon,
}: EmptyStateProps) {
  return (
    <Card className="border-2 border-dashed">
      <CardHeader>
        <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
          {icon && (
            <div className="flex-shrink-0 text-muted-foreground">
              {icon}
            </div>
          )}
          <div className="space-y-1.5 sm:space-y-2">
            <CardTitle className="text-xl sm:text-2xl">
              {title}
            </CardTitle>
            <CardDescription className="text-sm max-w-md mx-auto
                                       sm:text-base">
              {description}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      {actionLabel && actionHref && (
        <CardContent className="flex justify-center pb-6 sm:pb-8">
          <Button asChild variant="default" size="default">
            <Link href={actionHref}>
              {actionLabel}
            </Link>
          </Button>
        </CardContent>
      )}
    </Card>
  );
}
