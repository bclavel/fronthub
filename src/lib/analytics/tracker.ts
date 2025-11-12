/**
 * Analytics tracker utility
 * Handles sending analytics events to the API
 * Generates and persists session IDs
 */

'use client';

const ANALYTICS_API = '/api/analytics';
const SESSION_ID_KEY = 'analytics_session_id';

/**
 * Generate a unique session ID using crypto.randomUUID()
 * Falls back to timestamp-based ID if crypto is unavailable
 */
function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older browsers
  return `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Get or create session ID from localStorage
 * Session ID persists across page navigations
 */
export function getSessionId(): string {
  if (typeof window === 'undefined') {
    return '';
  }

  let sessionId = localStorage.getItem(SESSION_ID_KEY);

  if (!sessionId) {
    sessionId = generateSessionId();
    localStorage.setItem(SESSION_ID_KEY, sessionId);
  }

  return sessionId;
}

/**
 * Event payload interface
 */
interface EventPayload {
  eventType: 'pageView' | 'click' | 'formSubmit' | 'navigation';
  pathname: string;
  sessionId: string;
  userId?: string;
  contentId?: string;
  metadata?: Record<string, any>;
}

/**
 * Send analytics event to API
 * Logs to console in development mode
 * Handles errors gracefully to not break user experience
 */
export async function sendEvent(
  eventType: EventPayload['eventType'],
  pathname: string,
  metadata?: Record<string, any>
): Promise<void> {
  try {
    const sessionId = getSessionId();

    const payload: EventPayload = {
      eventType,
      pathname,
      sessionId,
      metadata: metadata || {},
    };

    // Log to console in development mode
    if (process.env.NODE_ENV === 'development') {
      console.log('[Analytics]', payload);
    }

    // Send to API
    const response = await fetch(ANALYTICS_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Analytics API error: ${response.status}`);
    }
  } catch (error) {
    // Log error but don't throw - analytics failures shouldn't break the app
    if (process.env.NODE_ENV === 'development') {
      console.error('[Analytics Error]', error);
    }
  }
}

/**
 * Track page view event
 */
export function trackPageView(pathname: string, metadata?: Record<string, any>): void {
  sendEvent('pageView', pathname, metadata);
}

/**
 * Track click event
 */
export function trackClick(
  pathname: string,
  elementId: string,
  metadata?: Record<string, any>
): void {
  sendEvent('click', pathname, {
    ...metadata,
    elementId,
  });
}

/**
 * Track form submission event
 */
export function trackFormSubmit(
  pathname: string,
  formType: string,
  metadata?: Record<string, any>
): void {
  sendEvent('formSubmit', pathname, {
    ...metadata,
    formType,
  });
}

/**
 * Track navigation event
 */
export function trackNavigation(
  pathname: string,
  from: string,
  to: string,
  metadata?: Record<string, any>
): void {
  sendEvent('navigation', pathname, {
    ...metadata,
    from,
    to,
  });
}
