/**
 * AnalyticsProvider component
 * Automatically tracks page views on route changes
 * Wraps application to provide analytics context
 */

'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { trackPageView } from '@/lib/analytics/tracker';

interface AnalyticsProviderProps {
  children: React.ReactNode;
}

/**
 * Provider component for analytics tracking
 * Automatically tracks page views when pathname changes
 * Uses debouncing to prevent duplicate tracking
 */
export function AnalyticsProvider({ children }: AnalyticsProviderProps) {
  const pathname = usePathname();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastPathnameRef = useRef<string>('');
  const hasMountedRef = useRef(false);

  useEffect(() => {
    // Wait for client-side hydration to complete
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    // Clear any pending timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Skip if pathname hasn't changed
    if (pathname === lastPathnameRef.current) {
      return;
    }

    // Debounce page view tracking (300ms)
    timeoutRef.current = setTimeout(() => {
      trackPageView(pathname);
      lastPathnameRef.current = pathname;
    }, 300);

    // Cleanup on unmount or pathname change
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [pathname]);

  return <>{children}</>;
}
