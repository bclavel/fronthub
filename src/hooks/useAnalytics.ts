/**
 * useAnalytics hook
 * Provides analytics tracking functions for React components
 */

'use client';

import { usePathname } from 'next/navigation';
import { trackPageView, trackClick, trackFormSubmit, trackNavigation } from '@/lib/analytics/tracker';

/**
 * Analytics hook interface
 */
export interface AnalyticsHook {
  trackEvent: (eventType: 'pageView' | 'click' | 'formSubmit' | 'navigation', metadata?: Record<string, any>) => void;
  trackPageView: (metadata?: Record<string, any>) => void;
  trackClick: (elementId: string, metadata?: Record<string, any>) => void;
  trackFormSubmit: (formType: string, metadata?: Record<string, any>) => void;
  trackNavigation: (from: string, to: string, metadata?: Record<string, any>) => void;
}

/**
 * Hook for tracking analytics events
 * Automatically includes current pathname
 */
export function useAnalytics(): AnalyticsHook {
  const pathname = usePathname();

  return {
    /**
     * Generic event tracking
     */
    trackEvent: (eventType, metadata) => {
      switch (eventType) {
        case 'pageView':
          trackPageView(pathname, metadata);
          break;
        case 'click':
          trackClick(pathname, metadata?.elementId || 'unknown', metadata);
          break;
        case 'formSubmit':
          trackFormSubmit(pathname, metadata?.formType || 'unknown', metadata);
          break;
        case 'navigation':
          trackNavigation(pathname, metadata?.from || pathname, metadata?.to || '', metadata);
          break;
      }
    },

    /**
     * Track page view
     */
    trackPageView: (metadata) => {
      trackPageView(pathname, metadata);
    },

    /**
     * Track click event
     */
    trackClick: (elementId, metadata) => {
      trackClick(pathname, elementId, metadata);
    },

    /**
     * Track form submission
     */
    trackFormSubmit: (formType, metadata) => {
      trackFormSubmit(pathname, formType, metadata);
    },

    /**
     * Track navigation
     */
    trackNavigation: (from, to, metadata) => {
      trackNavigation(pathname, from, to, metadata);
    },
  };
}
