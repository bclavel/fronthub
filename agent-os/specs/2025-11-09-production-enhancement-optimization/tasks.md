# Task Breakdown: Production Enhancement & Optimization

## Overview
Total Tasks: 8 Task Groups (approximately 55 sub-tasks)
Assigned roles: database-engineer, api-engineer, ui-designer, testing-engineer

## Task List

### Database & Analytics Foundation

#### Task Group 1: Analytics Data Model
**Assigned implementer:** database-engineer
**Dependencies:** None

- [x] 1.0 Complete analytics database layer
  - [x] 1.1 Write 2-8 focused tests for AnalyticsEvent model
    - Limit to 2-8 highly focused tests maximum
    - Test only critical model behaviors (e.g., event creation, required fields, timestamp generation, index usage)
    - Skip exhaustive coverage of all methods and edge cases
  - [x] 1.2 Create AnalyticsEvent model
    - Fields: eventType (enum: 'pageView', 'click', 'formSubmit', 'navigation'), userId (ObjectId, optional), sessionId (string), contentId (ObjectId, optional), pathname (string), metadata (object), timestamp (Date, default: Date.now)
    - Validations: eventType required and enum-constrained, pathname required, sessionId required
    - Indexes: timestamp (for time-based queries), eventType (for filtering), contentId (for content analytics)
    - Reference pattern from: `/src/lib/models/Content.ts` for Mongoose patterns
  - [x] 1.3 Create model helper methods
    - Method: createPageView(pathname, userId?, contentId?, metadata?)
    - Method: createClickEvent(pathname, elementId, userId?, metadata?)
    - Method: createFormSubmit(pathname, formType, userId?, metadata?)
    - Follow existing model patterns for instance and static methods
  - [x] 1.4 Ensure database layer tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify model creates documents with correct schema
    - Verify indexes are properly defined
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- AnalyticsEvent model creates valid documents
- All indexes are properly configured
- Helper methods work correctly
- Follows Mongoose patterns from existing models

---

### API Layer - Analytics & Security

#### Task Group 2: Analytics API Endpoint
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1

- [x] 2.0 Complete analytics API endpoint
  - [x] 2.1 Write 2-8 focused tests for analytics API
    - Limit to 2-8 highly focused tests maximum
    - Test only critical endpoint behaviors (e.g., successful event creation, validation error handling, session tracking)
    - Skip exhaustive testing of all scenarios
  - [x] 2.2 Create POST /api/analytics route
    - File: `/src/app/api/analytics/route.ts`
    - Accept: { eventType, pathname, contentId?, userId?, metadata? }
    - Zod schema validation: eventType (enum), pathname (string, required), contentId (ObjectId, optional), metadata (object, optional)
    - Generate sessionId from request if not provided (use client-side sessionId if available)
    - Follow pattern from: `/src/app/api/admin/analytics/route.ts` for API structure
  - [x] 2.3 Implement event creation logic
    - Validate request body with Zod schema
    - Create AnalyticsEvent document using helper methods from Task 1.3
    - Log event to console in development mode: `process.env.NODE_ENV === 'development'`
    - Return: { success: true, eventId: createdEvent._id }
    - Use handleApiError for error handling
  - [x] 2.4 Add response formatting
    - Success: 201 Created with { success: true, eventId }
    - Validation error: 400 Bad Request with Zod error details
    - Server error: 500 Internal Server Error with sanitized message
    - Follow pattern from: `/src/lib/api/error-handler.ts`
  - [x] 2.5 Ensure API layer tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify endpoint creates AnalyticsEvent documents
    - Verify validation errors are properly returned
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- POST /api/analytics endpoint works correctly
- Request validation with Zod functions properly
- Events are stored in MongoDB
- Console logging works in development mode
- Proper error responses for all failure cases

---

#### Task Group 3: Rate Limiting & Security Middleware
**Assigned implementer:** api-engineer
**Dependencies:** None

- [ ] 3.0 Complete rate limiting and security implementation
  - [ ] 3.1 Write 2-8 focused tests for rate limiting
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., limit enforcement, reset timing, 429 response)
    - Skip exhaustive edge case testing
  - [ ] 3.2 Create rate limiting utility
    - File: `/src/lib/middleware/rate-limit.ts`
    - Implement in-memory Map storage: { [key: string]: { count: number, resetTime: number } }
    - Key format: `${ip}:${pathname}` (extract IP from request headers)
    - Default limit: 100 requests per 15 minutes (900000ms)
    - Sliding window algorithm: reset count when resetTime expires
    - Return: { allowed: boolean, limit: number, remaining: number, resetTime: number }
  - [ ] 3.3 Implement cleanup logic
    - Function: cleanupExpiredEntries() to remove expired rate limit records
    - Run cleanup every 5 minutes using setInterval in middleware initialization
    - Prevent memory leaks by limiting Map size (max 10000 entries, remove oldest if exceeded)
  - [ ] 3.4 Extend existing middleware.ts
    - File: `/src/middleware.ts`
    - Import rate limit utility
    - Add rate limit check BEFORE existing authentication logic
    - Apply to all /api/* routes
    - Return 429 response when limit exceeded with headers:
      - X-RateLimit-Limit: maximum requests allowed
      - X-RateLimit-Remaining: remaining requests in window
      - X-RateLimit-Reset: timestamp when limit resets
      - Retry-After: seconds to wait before retrying
    - Follow existing middleware pattern from `/src/middleware.ts`
  - [ ] 3.5 Configure security headers in next.config.mjs
    - Add async headers() function
    - Apply to all routes (source: '/:path*')
    - Headers:
      - Strict-Transport-Security: "max-age=31536000; includeSubDomains"
      - X-Content-Type-Options: "nosniff"
      - X-Frame-Options: "DENY"
      - Content-Security-Policy: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://*.mongodb.net;"
    - Reference: Next.js security headers documentation
  - [ ] 3.6 Ensure middleware tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify rate limiting triggers after threshold
    - Verify security headers are present
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- Rate limiting enforces 100 requests per 15 minutes
- 429 responses include proper rate limit headers
- Security headers present in all responses
- CSP allows required inline scripts/styles and MongoDB Atlas domains
- Expired entries are cleaned up to prevent memory leaks

---

### SEO & Discovery

#### Task Group 4: Meta Tags & Sitemap
**Assigned implementer:** ui-designer
**Dependencies:** None

- [ ] 4.0 Complete SEO meta tags and sitemap
  - [ ] 4.1 Write 2-8 focused tests for sitemap generation
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., sitemap structure, content inclusion, valid XML)
    - Skip exhaustive coverage
  - [ ] 4.2 Create meta tags utility
    - File: `/src/lib/utils/meta-tags.ts`
    - Function: generateMetadata(title?, description?, openGraph?)
    - Returns: Next.js Metadata object with defaults
    - Defaults: title: 'FrontHub - Internal Knowledge Platform', description: from current layout.tsx
    - Open Graph: og:title, og:description, og:type: 'website', og:url (dynamic)
    - Export type: MetadataOptions for reuse
  - [ ] 4.3 Update root layout metadata
    - File: `/src/app/layout.tsx`
    - Use generateMetadata helper for default metadata
    - Add Open Graph tags using Next.js Metadata API
    - Include favicon links in metadata.icons
    - Reference pattern from: current metadata in layout.tsx
  - [ ] 4.4 Add per-page metadata to key routes
    - Files: `/src/app/dashboard/page.tsx`, `/src/app/submit/page.tsx`, `/src/app/profile/page.tsx`
    - Export generateMetadata function for each page
    - Use utility function with page-specific overrides
    - Include relevant keywords per page
    - Example: Dashboard = "dashboard, knowledge hub, internal content"
  - [ ] 4.5 Create dynamic sitemap generator
    - File: `/src/app/sitemap.ts` (Next.js convention)
    - Export default async function sitemap()
    - Query Content model: Content.find({ status: 'approved' }).select('_id title type updatedAt submittedAt')
    - Generate entries with:
      - url: `${baseUrl}/content/${content._id}`
      - lastModified: content.updatedAt || content.submittedAt
      - changeFrequency: 'weekly' for dynamic content, 'monthly' for static pages
      - priority: 0.8 for content pages, 1.0 for homepage, 0.5 for other pages
    - Include static routes: /, /dashboard, /submit, /profile
    - Return: MetadataRoute.Sitemap format
    - Reference: Next.js sitemap documentation
  - [ ] 4.6 Ensure SEO tests pass
    - Run ONLY the 2-8 tests written in 4.1
    - Verify sitemap generates valid XML structure
    - Verify metadata utility returns correct format
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 4.1 pass
- Meta tags utility generates proper Metadata objects
- Root layout has default Open Graph tags
- Key pages have custom metadata
- Sitemap.xml accessible at /sitemap.xml
- Sitemap includes all approved content with proper attributes
- Valid XML structure with correct priorities and change frequencies

---

#### Task Group 5: Favicon Generation
**Assigned implementer:** ui-designer
**Dependencies:** None

- [ ] 5.0 Complete favicon generation
  - [ ] 5.1 Write 2-8 focused tests for favicon script
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., file generation, correct sizes, Sharp usage)
    - Skip exhaustive format testing
  - [ ] 5.2 Create favicon generation script
    - File: `/src/scripts/generate-favicons.ts`
    - Use Sharp library (already in dependencies) for image processing
    - Read Tailwind primary color from `/src/app/globals.css` (--primary variable: 222.2 47.4% 11.2%)
    - Convert HSL to RGB for Sharp: use color conversion utility
    - Create base SVG with primary color (simple geometric shape or letter "F")
    - Generate formats:
      - favicon.ico (combined 16x16 and 32x32 using ico library)
      - favicon-16x16.png
      - favicon-32x32.png
      - apple-touch-icon.png (180x180)
      - favicon.svg (vector version with primary color fill)
    - Save all files to `/public/` directory
    - Log generation success/failure to console
  - [ ] 5.3 Add npm script for favicon generation
    - File: `package.json`
    - Add script: "generate:favicons": "tsx src/scripts/generate-favicons.ts"
    - Ensure tsx is in devDependencies (should already be present)
  - [ ] 5.4 Update layout with favicon links
    - File: `/src/app/layout.tsx`
    - Add metadata.icons configuration:
      - icon: [{ url: '/favicon.ico' }, { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' }, { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' }, { url: '/favicon.svg', type: 'image/svg+xml' }]
      - apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }]
    - Use Next.js Metadata API format
  - [ ] 5.5 Run favicon generation script
    - Execute: pnpm run generate:favicons
    - Verify all files created in /public/
    - Check file sizes are appropriate
    - Visual check of favicon appearance
  - [ ] 5.6 Ensure favicon tests pass
    - Run ONLY the 2-8 tests written in 5.1
    - Verify script generates all required formats
    - Verify files are saved to /public/
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 5.1 pass
- Script generates all 5 favicon formats
- All favicons use Tailwind primary color
- Files saved to /public/ directory
- Npm script executes successfully
- Favicons linked in root layout
- No 404 errors for favicon requests in browser console

---

### User Experience - Error Handling & Loading States

#### Task Group 6: 404 Page & Error Boundaries
**Assigned implementer:** ui-designer
**Dependencies:** None

- [ ] 6.0 Complete 404 page and error boundaries
  - [ ] 6.1 Write 2-8 focused tests for error pages
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., page renders, buttons work, environment-based messaging)
    - Skip exhaustive interaction testing
  - [ ] 6.2 Create custom 404 page
    - File: `/src/app/not-found.tsx` (Next.js convention)
    - Use Card component from shadcn/ui
    - Layout: Centered on page with max-width
    - Icon: AlertCircle from lucide-react (same pattern as error.tsx)
    - Heading: "This content doesn't exist" (h1, large text)
    - Description: "The page you're looking for could not be found. It may have been moved or deleted."
    - Two buttons:
      - "Try Again" - calls router.back() using useRouter from next/navigation
      - "Go to Dashboard" - calls router.push('/dashboard')
    - Reference pattern from: `/src/app/submit/error.tsx` for styling and layout
    - Use existing Button component with variants
  - [ ] 6.3 Enhance root error boundary
    - File: `/src/app/error.tsx` (should already exist, needs enhancement)
    - Add environment check: `process.env.NODE_ENV === 'development'`
    - Show technical details ONLY in development: error message, stack trace (if available)
    - Production message: "Something went wrong. Please try again."
    - Include "Try Again" button using reset() function
    - Include "Go to Dashboard" button for recovery
    - Use Card and Button components
    - Reference: `/src/app/submit/error.tsx` for existing pattern
  - [ ] 6.4 Add error boundaries to major route segments
    - Check if error.tsx exists in: /dashboard, /content, /profile
    - Create error.tsx files where missing using same pattern as root
    - Environment-aware error messages
    - Recovery options (Try Again, Go to Dashboard)
    - Consistent Card/Button styling
  - [ ] 6.5 Ensure error page tests pass
    - Run ONLY the 2-8 tests written in 6.1
    - Verify 404 page displays correctly
    - Verify navigation buttons work
    - Verify environment-based messaging
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 6.1 pass
- Custom 404 page displays with correct message
- Both navigation buttons work (Try Again, Go to Dashboard)
- Error boundaries show user-friendly messages in production
- Technical details visible only in development mode
- Consistent styling using Card and Button components
- Error pages match design pattern from submit/error.tsx

---

#### Task Group 7: Loading States
**Assigned implementer:** ui-designer
**Dependencies:** None

- [ ] 7.0 Complete loading state implementations
  - [ ] 7.1 Write 2-8 focused tests for loading components
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., skeleton renders, spinner displays, correct structure)
    - Skip exhaustive animation testing
  - [ ] 7.2 Create dashboard loading skeleton
    - File: `/src/app/dashboard/loading.tsx` (if route exists)
    - Mirror dashboard page structure with skeleton placeholders
    - Use pattern: `<div className="h-X bg-muted animate-pulse rounded w-Y" />`
    - Reference: `/src/app/submit/loading.tsx` for existing pattern
    - Skeleton elements for: page title, filter section, content grid
    - Grid structure should match actual dashboard layout
  - [ ] 7.3 Create content detail loading skeleton
    - File: `/src/app/content/[id]/loading.tsx`
    - Skeleton for: title, metadata, description, content sections, sidebar
    - Use bg-muted animate-pulse pattern
    - Different height/width combinations for visual hierarchy
    - Match structure of actual content detail page
  - [ ] 7.4 Create profile page loading skeleton
    - File: `/src/app/profile/loading.tsx` (if route exists)
    - Skeleton for: avatar, user info, stats cards, activity feed
    - Use consistent bg-muted animate-pulse pattern
    - Match profile page layout structure
  - [ ] 7.5 Add button loading states to async actions
    - Update components with async actions (forms, submission buttons, load more buttons)
    - Pattern: `disabled={isLoading}` on button
    - Conditional content: `{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}`
    - Reference: `/src/components/LoadMoreButton.tsx` for Loader2 usage
    - Apply to: submit forms, content actions, authentication buttons
  - [ ] 7.6 Ensure loading state tests pass
    - Run ONLY the 2-8 tests written in 7.1
    - Verify skeletons render with correct structure
    - Verify button spinners display during loading
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 7.1 pass
- Loading skeletons created for dashboard, content detail, and profile pages
- Skeletons use bg-muted animate-pulse pattern
- Skeletons mirror actual page structure
- Button loading states show Loader2 spinner
- Buttons disabled during loading
- Consistent with existing loading.tsx pattern

---

### Frontend - Analytics Tracking

#### Task Group 8: Analytics Client Implementation
**Assigned implementer:** ui-designer
**Dependencies:** Task Groups 1, 2

- [ ] 8.0 Complete analytics client tracking
  - [ ] 8.1 Write 2-8 focused tests for analytics components
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., page view tracking, event sending, hook usage)
    - Skip exhaustive event type testing
  - [ ] 8.2 Create analytics tracker utility
    - File: `/src/lib/analytics/tracker.ts`
    - Function: sendEvent(eventType, pathname, metadata?)
    - Generate sessionId using crypto.randomUUID() if not in localStorage
    - Store sessionId in localStorage: 'analytics_session_id'
    - Format event payload: { eventType, pathname, sessionId, metadata, timestamp: Date.now() }
    - Send to /api/analytics using fetch
    - Log events to console in development mode
    - Handle fetch errors gracefully (don't break page if analytics fails)
  - [ ] 8.3 Create useAnalytics hook
    - File: `/src/hooks/useAnalytics.ts`
    - 'use client' directive
    - Return object: { trackEvent, trackPageView, trackClick, trackFormSubmit }
    - trackEvent: generic event tracking
    - trackPageView: automatically includes pathname
    - trackClick: accepts elementId and metadata
    - trackFormSubmit: accepts formType and metadata
    - Use tracker utility functions
    - TypeScript types for all functions
  - [ ] 8.4 Create AnalyticsProvider component
    - File: `/src/components/analytics/AnalyticsProvider.tsx`
    - 'use client' directive
    - Wrap children in context provider (create AnalyticsContext)
    - Use usePathname() from next/navigation
    - Use useEffect to track page views on pathname change
    - Track page view with 300ms debounce (prevent duplicate tracking)
    - Provide useAnalytics hook value via context
    - Pass user ID from session if authenticated
  - [ ] 8.5 Integrate AnalyticsProvider in root layout
    - File: `/src/app/layout.tsx`
    - Import AnalyticsProvider
    - Wrap children with <AnalyticsProvider> inside <body>
    - Place after authentication provider if present
    - Ensure it doesn't block page rendering
  - [ ] 8.6 Add click tracking to key interactions
    - Add data-track attributes to important buttons/links
    - Examples: content cards, download buttons, navigation links
    - Use useAnalytics hook in interactive components
    - Track onClick events with element identifiers
    - Examples:
      - Content card click: trackClick('content-card', { contentId })
      - Download button: trackClick('download-button', { contentId, contentType })
  - [ ] 8.7 Add form submission tracking
    - Track form submissions in: login, signup, content submit, profile update
    - Use trackFormSubmit from useAnalytics hook
    - Track on successful submission (after validation)
    - Include form type and relevant metadata
    - Examples:
      - Login: trackFormSubmit('login', { method: 'credentials' })
      - Content submit: trackFormSubmit('content-submit', { type: contentType })
  - [ ] 8.8 Ensure analytics tests pass
    - Run ONLY the 2-8 tests written in 8.1
    - Verify page view tracking works
    - Verify manual event tracking works
    - Verify sessionId persists in localStorage
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 8.1 pass
- Page views tracked automatically on route changes
- Click events tracked on key interactions
- Form submissions tracked on major forms
- SessionId generated and persisted in localStorage
- Events sent to /api/analytics endpoint
- Events logged to console in development mode
- Analytics tracking adds < 50ms overhead to page loads
- Analytics failures don't break user experience

---

### Testing & Verification

#### Task Group 9: Test Review & Integration Testing
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-8

- [ ] 9.0 Review existing tests and fill critical gaps only
  - [ ] 9.1 Review tests from Task Groups 1-8
    - Review the 2-8 tests written by database-engineer (Task 1.1)
    - Review the 2-8 tests written by api-engineer (Tasks 2.1, 3.1)
    - Review the 2-8 tests written by ui-designer (Tasks 4.1, 5.1, 6.1, 7.1, 8.1)
    - Total existing tests: approximately 14-56 tests
  - [ ] 9.2 Analyze test coverage gaps for THIS feature only
    - Identify critical user workflows that lack test coverage
    - Focus ONLY on gaps related to production enhancement feature requirements
    - Do NOT assess entire application test coverage
    - Prioritize end-to-end workflows over unit test gaps
    - Key workflows to verify:
      - SEO: Meta tags render correctly on pages
      - Security: Rate limiting enforces limits across multiple requests
      - Error handling: 404 page and error boundaries recover gracefully
      - Loading states: Skeletons display during navigation
      - Analytics: Full tracking flow from event to database storage
  - [ ] 9.3 Write up to 10 additional strategic tests maximum
    - Add maximum of 10 new integration/E2E tests to fill critical gaps
    - Focus on integration points and end-to-end workflows
    - Suggested test scenarios (select most critical):
      - Security headers integration test: Verify all headers present in real HTTP response
      - Rate limiting integration test: Send 101 requests and verify 429 on 101st request
      - Analytics workflow test: Track page view, verify AnalyticsEvent in database
      - Sitemap integration test: Fetch /sitemap.xml, verify XML structure and content URLs
      - 404 page navigation test: Visit non-existent route, verify page loads, test buttons
      - Error boundary test: Trigger component error, verify user-friendly message in production mode
      - Loading state test: Navigate between routes, verify skeletons appear before content
      - Meta tags rendering test: Visit page, verify Open Graph tags in HTML head
      - Favicon integration test: Verify all favicon files exist and return 200 status
      - Analytics session persistence test: Verify sessionId persists across page navigations
    - Do NOT write comprehensive coverage for all scenarios
    - Skip edge cases and performance tests unless business-critical
  - [ ] 9.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's feature (tests from 1.1, 2.1, 3.1, 4.1, 5.1, 6.1, 7.1, 8.1, and 9.3)
    - Expected total: approximately 24-66 tests maximum
    - Do NOT run the entire application test suite
    - Verify critical workflows pass
    - Generate test coverage report for feature files only
  - [ ] 9.5 Perform manual testing checklist
    - SEO: View page source, verify meta tags and Open Graph tags
    - SEO: Visit /sitemap.xml, verify all content URLs present
    - Favicons: Check browser tab icon in Chrome, Safari, Firefox
    - Security: Verify headers using browser DevTools Network tab
    - Security: Test rate limiting by making 101+ rapid requests
    - Error handling: Navigate to /nonexistent-route, verify 404 page
    - Error handling: Trigger error in component, verify error boundary
    - Loading states: Navigate between pages, verify skeletons appear
    - Analytics: Navigate pages, check browser console for event logs
    - Analytics: Check MongoDB for AnalyticsEvent documents
    - Analytics: Click tracked elements, verify events in console/database
    - Cross-browser: Test favicons and error pages in multiple browsers

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 24-66 tests total)
- Critical user workflows for production enhancement are covered
- No more than 10 additional tests added by testing-engineer
- Testing focused exclusively on this spec's feature requirements
- Security headers present in all responses (verified with integration test)
- Rate limiting works correctly (verified with integration test)
- Analytics tracking workflow functions end-to-end
- SEO meta tags and sitemap are correct
- Error handling and loading states work as expected
- Manual testing checklist completed successfully
- All acceptance criteria from Task Groups 1-8 verified

---

## Execution Order

Recommended implementation sequence:

1. **Database & Analytics Foundation** (Task Group 1)
   - Establish data model for analytics tracking
   - No dependencies, can start immediately

2. **API Layer - Analytics & Security** (Task Groups 2-3)
   - Build analytics endpoint (depends on Task Group 1)
   - Implement rate limiting and security headers (independent)
   - Can run Task Groups 2 and 3 in parallel

3. **SEO & Discovery** (Task Groups 4-5)
   - Implement meta tags and sitemap (independent)
   - Generate favicons (independent)
   - Can run both in parallel
   - No dependencies on other task groups

4. **User Experience - Error Handling & Loading States** (Task Groups 6-7)
   - Create 404 page and error boundaries (independent)
   - Implement loading skeletons (independent)
   - Can run both in parallel
   - No dependencies on other task groups

5. **Frontend - Analytics Tracking** (Task Group 8)
   - Implement analytics client (depends on Task Groups 1, 2)
   - Must wait for analytics API endpoint to be complete

6. **Testing & Verification** (Task Group 9)
   - Review all tests and fill gaps (depends on Task Groups 1-8)
   - Must be done last after all implementation is complete

**Parallel Execution Opportunities:**
- Task Groups 1, 3, 4, 5, 6, 7 have no dependencies and can be executed in parallel
- Task Group 2 depends only on Task Group 1
- Task Group 8 depends on Task Groups 1 and 2
- Task Group 9 must be executed last

**Critical Path:**
Task Group 1 → Task Group 2 → Task Group 8 → Task Group 9

**Estimated Timeline:**
- Task Groups 1-7: Can be completed in 2-3 days with parallel execution
- Task Group 8: 1 day (depends on Groups 1-2)
- Task Group 9: 1 day (testing and verification)
- Total: 4-5 days with efficient parallel execution

## Notes

- **Minimal Testing During Development**: Each task group writes only 2-8 focused tests, running ONLY those tests (not the full suite) until the final testing phase
- **Strategic Test Coverage**: Testing-engineer adds maximum 10 tests to fill critical gaps, focusing on integration workflows
- **Environment Awareness**: All error messages, analytics logging, and technical details are environment-aware (dev vs production)
- **Reusability**: Leverages existing components (Card, Button, Alert), patterns (loading.tsx, error.tsx), and utilities (error-handler.ts)
- **Standards Compliance**: All implementations follow existing code standards, Mongoose patterns, Next.js conventions, and Tailwind styling
- **No External Dependencies**: Feature uses only existing packages (Next.js, Mongoose, Sharp, Zod, Lucide-react)
- **Performance Conscious**: Analytics tracking designed for < 50ms overhead, rate limiting prevents abuse without impacting legitimate users
- **Security First**: CSP configured to allow necessary functionality while protecting against common vulnerabilities
