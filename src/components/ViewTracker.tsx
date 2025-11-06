/**
 * View Tracker Component
 * Client component that tracks unique content views for authenticated users
 * Calls view tracking API endpoint once per page mount
 */

'use client';

import { useEffect, useState } from 'react';

interface ViewTrackerProps {
  contentId: string;
  userId: string | undefined;
  initialViewCount: number;
}

/**
 * ViewTracker client component
 * Tracks unique views and updates view count on success
 */
export function ViewTracker({ contentId, userId, initialViewCount }: ViewTrackerProps) {
  const [viewCount, setViewCount] = useState(initialViewCount);

  useEffect(() => {
    // Only track for authenticated users
    if (!userId) {
      return;
    }

    // Track view once per page mount
    const trackView = async () => {
      try {
        const response = await fetch(`/api/content/${contentId}/view`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId }),
        });

        if (response.ok) {
          const result = await response.json();

          // Update local view count if this was a new view
          if (result.success && result.isNewView) {
            setViewCount(result.viewCount);
          }
        }
      } catch (error) {
        // Handle errors silently - don't block page load
        console.error('Error tracking view:', error);
      }
    };

    trackView();
  }, [contentId, userId]); // Only run once when contentId or userId changes

  // This component doesn't render anything visible
  return null;
}
