# Specification: Production Enhancement & Optimization

## Goal
Prepare the application for production deployment by implementing essential SEO capabilities, security hardening, custom error handling, loading states, and analytics tracking to ensure discoverability, security, user-friendliness, and actionable insights.

## User Stories
- As a platform administrator, I want comprehensive SEO meta tags so that our content is discoverable through search engines and social media sharing
- As a platform user, I want clear feedback when pages fail to load so that I know what went wrong and how to recover
- As a developer, I want security headers and rate limiting so that the application is protected against common web vulnerabilities
- As a platform user, I want to see loading indicators so that I know the application is working and not frozen
- As a platform administrator, I want to track user engagement so that I can understand how users interact with the platform
- As a platform user, I want a helpful 404 page so that I can navigate back when accessing non-existent content

## Core Requirements

### Functional Requirements

**SEO & Discovery:**
- Per-page meta tags (title, description, keywords) with global defaults as fallback
- Open Graph tags for social sharing (og:title, og:description only - og:image is out of scope)
- Auto-generated sitemap.xml with all public content pages, priority weights, and change frequencies
- Multi-format favicon support (ICO, PNG, SVG) generated from Tailwind primary color
- Favicon sizes for various devices (16x16, 32x32, 180x180 for Apple Touch Icon)

**Security:**
- HTTP security headers: Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options
- Content Security Policy with moderate restrictions (allow inline scripts/styles, whitelist MongoDB Atlas domains)
- Rate limiting middleware for API endpoints to prevent abuse
- Environment-aware error messaging (technical details in dev, user-friendly in production)

**User Experience:**
- Custom 404 page with message "This content doesn't exist"
- 404 page navigation options: "Try Again" button AND "Go to Dashboard" button
- Error boundaries with retry/refresh capabilities
- User-friendly error messages in production, technical details visible in development mode
- Consistent error display using existing Card and Button components

**Loading States:**
- Skeleton screens for content-heavy areas using bg-muted animate-pulse pattern
- Spinners for buttons and action triggers using Loader2 from lucide-react
- Consistent with existing loading state patterns (follow /src/app/submit/loading.tsx)
- Loading states should appear within 200ms for good perceived performance

**Analytics:**
- Custom analytics solution (no third-party services like Google Analytics)
- Page view tracking for content consumption metrics
- Event tracking for clicks, form submissions, and navigation actions
- Content engagement tracking (views, downloads, likes)
- Console-based logging (no external logging service for now)
- Store events in MongoDB for future analysis

### Non-Functional Requirements
- Security headers must be applied to all responses via Next.js config
- Rate limiting should not impact legitimate user behavior (reasonable thresholds)
- Loading states should appear immediately on navigation
- Sitemap generation should be automated and update with content changes
- Analytics tracking should not impact page load performance (< 50ms overhead)
- Error boundaries should prevent cascading failures in the UI
- All implementations must follow existing code standards and patterns

## Visual Design
No mockups provided. Follow existing UI patterns:
- Use existing Card, Button, and Alert components from shadcn/ui
- Match error page styling to /src/app/submit/error.tsx pattern
- Maintain consistent spacing and typography from globals.css
- Loading skeletons should mirror the structure they represent
- Follow Tailwind utility classes for all styling

## Reusable Components

### Existing Code to Leverage

**Loading States:**
- `/src/app/submit/loading.tsx` - Skeleton screen pattern with bg-muted animate-pulse
- `/src/components/LoadMoreButton.tsx` - Loader2 spinner pattern for buttons
- Pattern: `<div className="h-X bg-muted animate-pulse rounded w-Y" />`
- Use lucide-react Loader2 icon for spinners

**Error Handling:**
- `/src/app/submit/error.tsx` - Error boundary with retry button and conditional dev/prod messaging
- `/src/lib/api/error-handler.ts` - Centralized API error handling with custom error classes
- Pattern: Check `process.env.NODE_ENV === 'development'` for technical details
- Error classes: ApiError, AuthenticationError, AuthorizationError, NotFoundError, ValidationError
- Console logging with console.error()

**Security & Middleware:**
- `/src/middleware.ts` - Existing middleware pattern for route protection using next-auth
- Pattern: Extend existing middleware with security headers and rate limiting
- Uses getToken from next-auth/jwt for authentication checks

**UI Components:**
- `/src/components/ui/button.tsx` - Reusable Button with variants (default, destructive, outline, etc.)
- `/src/components/ui/card.tsx` - Card, CardHeader, CardContent, CardTitle components
- Lucide-react icons: AlertCircle (errors), Loader2 (loading), Home (navigation)

**Analytics Foundation:**
- `/src/app/api/admin/analytics/route.ts` - Existing analytics API endpoint pattern
- `/src/lib/models/Content.ts` - viewCount, viewedBy, likeCount, downloadCount tracking already exists
- Pattern: Extend existing tracking infrastructure with event logging
- Use Mongoose for MongoDB operations

**Meta Tags:**
- `/src/app/layout.tsx` - Root layout with basic metadata example
- Pattern: Use Next.js Metadata API and generateMetadata for per-page tags
- Current metadata: title: 'FrontHub - Internal Knowledge Platform', description defined

**Theme Configuration:**
- `/tailwind.config.js` - Primary color defined in theme (hsl(var(--primary)))
- `/src/app/globals.css` - CSS variables for primary: 222.2 47.4% 11.2%
- Use these colors for favicon generation

**API Patterns:**
- Existing API routes in `/src/app/api/` using NextResponse
- Pattern: Use handleApiError for consistent error responses
- Zod validation with schemas
- Session checking with getServerSession

### New Components Required

**Sitemap Generation:**
- New route: `/src/app/sitemap.ts` (Next.js convention for dynamic sitemaps)
- Query Content model for all public content
- Generate sitemap entries with lastModified, changeFrequency, priority
- Cannot reuse existing - no sitemap functionality exists

**Favicon Generation:**
- New script: `/src/scripts/generate-favicons.ts`
- Use Sharp library (already in dependencies) to generate multiple sizes from single source
- Generate: favicon.ico, favicon-16x16.png, favicon-32x32.png, apple-touch-icon.png (180x180), favicon.svg
- Use Tailwind primary color from CSS variables
- Cannot reuse existing - no favicon generation exists

**Rate Limiting Middleware:**
- New utility: `/src/lib/middleware/rate-limit.ts`
- Implement in-memory rate limiting with sliding window algorithm
- Track by IP address or session
- Return 429 with appropriate headers
- Cannot reuse existing - no rate limiting exists

**Analytics Tracking System:**
- New model: `/src/lib/models/AnalyticsEvent.ts` - Store analytics events in MongoDB
- New API route: `/src/app/api/analytics/route.ts` - Receive and validate analytics events
- New component: `/src/components/analytics/AnalyticsProvider.tsx` - Client component to track events
- New hook: `/src/hooks/useAnalytics.ts` - Hook for manual event tracking
- New utility: `/src/lib/analytics/tracker.ts` - Event formatting and sending logic
- Cannot reuse existing - tracking infrastructure needs to be built

**Meta Tags Utility:**
- New utility: `/src/lib/utils/meta-tags.ts`
- Helper functions to generate metadata with defaults
- Support per-page overrides
- Open Graph tag generation
- Cannot reuse existing - no centralized meta tag utility exists

**404 Page:**
- New page: `/src/app/not-found.tsx`
- Custom 404 with Card layout, AlertCircle icon, error message, two navigation buttons
- Cannot reuse existing - Next.js requires specific not-found.tsx file for custom 404

**Loading Skeletons:**
- Create page-specific loading.tsx files for routes missing them:
  - `/src/app/dashboard/loading.tsx` (if dashboard route exists)
  - `/src/app/content/[id]/loading.tsx` (if not already present)
  - `/src/app/explore/loading.tsx` (if not already present)
- Follow pattern from /src/app/submit/loading.tsx

## Technical Approach

### Database
**Models:**
- Leverage existing Content model for sitemap generation (no changes needed)
- Create new AnalyticsEvent model:
  - eventType: string (enum: 'pageView', 'click', 'formSubmit', 'navigation')
  - userId: ObjectId (optional, reference to User)
  - sessionId: string (generated client-side)
  - contentId: ObjectId (optional, reference to Content)
  - pathname: string
  - metadata: object (flexible event-specific data)
  - timestamp: Date (default: Date.now)
  - Indexes: timestamp (for queries), eventType, contentId

**Queries:**
- Content.find().select('_id title type updatedAt submittedAt') - For sitemap generation
- AnalyticsEvent.create() - Store tracked events
- Future: Aggregation queries for analytics dashboard

### API

**New Endpoints:**
- `POST /api/analytics` - Event tracking endpoint
  - Accept: { eventType, pathname, contentId?, metadata? }
  - Validate with Zod schema
  - Create AnalyticsEvent document
  - Also log to console for development
  - Response: { success: true }
  - Rate limited to prevent spam

**Enhanced Endpoints:**
- Add rate limiting to all existing API routes via middleware
- Return 429 Too Many Requests with headers when limit exceeded:
  - X-RateLimit-Limit: maximum requests allowed
  - X-RateLimit-Remaining: remaining requests in window
  - X-RateLimit-Reset: timestamp when limit resets
  - Retry-After: seconds to wait before retrying

**Sitemap:**
- `GET /sitemap.xml` - Auto-generated from Next.js sitemap.ts
- Next.js handles the route automatically
- Returns XML with proper content-type header

### Frontend

**Meta Tags Implementation:**
- Extend root layout.tsx with default metadata object
- Add generateMetadata export to page components needing custom tags
- Include Open Graph tags: og:title, og:description, og:type, og:url
- Use Next.js Metadata API (no manual meta tag creation)
- Example structure:
  ```typescript
  export const metadata: Metadata = {
    title: 'Page Title',
    description: 'Page description',
    openGraph: {
      title: 'OG Title',
      description: 'OG Description',
      type: 'website',
    },
  }
  ```

**Loading States:**
- Create skeleton components for routes without loading.tsx:
  - Dashboard content grid skeleton
  - Content detail page skeleton
  - Profile page skeleton
  - Analytics dashboard skeleton
- Add button loading states to all async buttons:
  - disabled={isLoading} prop
  - Conditional render: `{isLoading ? <Loader2 className="animate-spin" /> : 'Label'}`
- Follow pattern from /src/app/submit/loading.tsx

**Error Boundaries:**
- Root error boundary exists in app/error.tsx
- Add environment check to show technical details only in development
- Pattern: `{process.env.NODE_ENV === 'development' && error && <div>{error.message}</div>}`
- Add similar error.tsx files to major route segments if missing
- Include retry button using reset() function

**404 Page:**
- Create /src/app/not-found.tsx with:
  - Card component wrapper
  - AlertCircle icon
  - Heading: "This content doesn't exist"
  - Description text
  - Two buttons: "Try Again" (useRouter().back()), "Go to Dashboard" (useRouter().push('/'))
- Match styling from /src/app/submit/error.tsx

**Analytics Client:**
- Create AnalyticsProvider that wraps app in root layout.tsx
- Track page views automatically using usePathname() and useEffect()
- Expose useAnalytics() hook returning trackEvent function
- Track specific events:
  - Clicks: Add data-track="event-name" attributes to elements
  - Form submissions: Track onSubmit events
  - Navigation: Track using Next.js router events
- Batch events and send to /api/analytics endpoint
- Log events to console in development mode

**Security Headers:**
- Configure in next.config.mjs using async headers() function
- Add headers to all routes:
  - Strict-Transport-Security: max-age=31536000; includeSubDomains
  - X-Content-Type-Options: nosniff
  - X-Frame-Options: DENY
  - Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://*.mongodb.net;

**Rate Limiting:**
- Extend existing middleware.ts
- Add rate limit check before other middleware logic
- Use in-memory Map to track: { [key: string]: { count: number, resetTime: number } }
- Key format: `${ip}:${pathname}`
- Default limit: 100 requests per 15 minutes
- Clear expired entries periodically
- Return 429 response when limit exceeded

### Favicon Generation

**Build-Time Script:**
- Create script in /src/scripts/generate-favicons.ts
- Read source image (create simple SVG with primary color if needed)
- Use Sharp library to generate:
  - favicon.ico (combined 16x16 and 32x32)
  - favicon-16x16.png
  - favicon-32x32.png
  - apple-touch-icon.png (180x180)
  - favicon.svg (vector version)
- Save to /public/ directory
- Run script via npm script in package.json

**HTML Integration:**
- Add link tags to root layout.tsx in <head>:
  ```html
  <link rel="icon" type="image/x-icon" href="/favicon.ico" />
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  ```

## Testing Strategy

**Unit Tests:**
- Rate limiting utility:
  - Test limit enforcement
  - Test reset timing
  - Test expired entry cleanup
- Meta tags utility:
  - Test default fallback
  - Test per-page overrides
  - Test Open Graph generation
- Analytics tracker:
  - Test event formatting
  - Test batch sending
  - Test localStorage persistence
- Sitemap generation:
  - Test XML structure
  - Test content inclusion
  - Test priority calculation

**Integration Tests:**
- Security headers:
  - Verify headers present in all responses
  - Test CSP allows required sources
- Rate limiting:
  - Send requests exceeding limit
  - Verify 429 responses
  - Verify rate limit headers
- Analytics tracking:
  - Create event via API
  - Verify AnalyticsEvent created in database
  - Verify console logging
- Error boundaries:
  - Trigger component error
  - Verify error display
  - Verify reset functionality
- 404 page:
  - Navigate to non-existent route
  - Verify page displays
  - Test navigation buttons

**Manual Testing:**
- SEO:
  - View page source for meta tags
  - Test with OpenGraph debugger (Facebook, LinkedIn)
  - Test with Twitter Card validator
- Favicons:
  - Test display in Chrome, Safari, Firefox, Edge
  - Test on iOS Safari, Android Chrome
- Loading states:
  - Navigate between pages
  - Verify skeleton screens appear
  - Submit forms and verify button spinners
- Error states:
  - Trigger API errors
  - Verify error messages
  - Test retry functionality
- Analytics:
  - Navigate pages and check console logs
  - Click tracked elements
  - Submit forms
  - Verify events in MongoDB
- Sitemap:
  - Visit /sitemap.xml
  - Verify XML structure
  - Check all content URLs present

## Dependencies
**Existing (no new dependencies needed):**
- Next.js 14 - Framework with App Router, Metadata API, sitemap support
- React - UI library
- TypeScript - Type safety
- Mongoose - MongoDB ODM for AnalyticsEvent model
- Tailwind CSS - Styling including primary color
- Lucide-react - Icons (AlertCircle, Loader2)
- Sharp - Image processing for favicons (already in dependencies)
- Zod - Schema validation for analytics events

## Integration Points
- Next.js middleware for security headers and rate limiting
- Root layout.tsx for AnalyticsProvider and default metadata
- Content model for sitemap generation (read-only, no changes)
- Existing error handling utilities (/src/lib/api/error-handler.ts)
- Existing UI components (Button, Card, etc.)
- Tailwind config for primary color in favicon generation
- MongoDB connection for AnalyticsEvent storage

## Out of Scope
**Explicitly excluded from this implementation:**
- Open Graph images (og:image) - future enhancement requiring image generation
- Cookie consent banners - GDPR compliance not required currently
- A/B testing framework - future feature for experimentation
- Monitoring dashboards - use external tools or Feature #11 analytics
- Performance profiling tools - use browser DevTools or external APM
- External error logging services (Sentry, etc.) - console logging only for now
- Real-time analytics - batch processing is sufficient
- Advanced bot detection - rate limiting provides basic protection
- Analytics data visualization - storage only, no charts in this feature
- Geographic/location tracking - privacy concerns, not needed
- Session replay tools - not needed for current use case

## Success Criteria

**SEO & Discovery:**
- All public pages have unique meta titles and descriptions visible in view-source
- Open Graph tags validate successfully on Facebook Sharing Debugger
- sitemap.xml accessible at /sitemap.xml with valid XML structure
- sitemap.xml contains all published content with lastModified dates
- Favicons display correctly in Chrome, Safari, Firefox, Edge, iOS Safari, Android Chrome
- No favicon 404 errors in browser console

**Security:**
- Security headers present in all HTTP responses (verify with browser DevTools)
- Security headers score passes analysis on securityheaders.com
- Rate limiting triggers 429 responses after threshold exceeded (100 requests in 15 min)
- CSP allows application functionality (no blocked resources in console)
- Rate limit headers (X-RateLimit-*) present in API responses

**User Experience:**
- 404 page displays correctly when navigating to non-existent routes
- Both navigation buttons on 404 page work correctly
- Error boundaries catch component errors without crashing entire app
- Loading skeletons appear immediately on page navigation
- Button spinners display during async operations (form submissions, data fetching)
- Users can recover from errors using "Try Again" button
- Error messages are user-friendly in production mode
- Error messages show technical details in development mode

**Analytics:**
- Page views tracked for all route navigations
- Click events tracked on elements with data-track attributes
- Form submissions tracked (login, signup, content submission)
- AnalyticsEvent documents created in MongoDB with correct schema
- Console logs show analytics events in development mode
- No console errors related to analytics tracking
- Analytics tracking adds less than 50ms overhead to page loads

**Technical:**
- All API endpoints have rate limiting applied
- Error messages sanitized in production (no stack traces or internal paths)
- Development mode shows full error details for debugging
- Favicon generation script runs successfully
- All favicon formats generated and present in /public/
- Sitemap updates automatically when content is added/modified
- No TypeScript errors in new code
- All tests pass
