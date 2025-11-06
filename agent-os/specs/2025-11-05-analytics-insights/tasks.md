# Task Breakdown: Analytics & Insights Dashboard

## Overview
Total Tasks: 28 sub-tasks across 4 task groups
Assigned roles: database-engineer, api-engineer, ui-designer, testing-engineer

## Task List

### Database Layer

#### Task Group 1: Schema Updates and Migrations
**Assigned implementer:** database-engineer
**Dependencies:** None

- [x] 1.0 Complete database schema updates
  - [x] 1.1 Write 2-8 focused tests for schema changes
    - Test viewedBy array functionality (add user, prevent duplicates)
    - Test lastLoginAt field updates
    - Test atomic operations on viewedBy field
    - Limit to 2-8 highly focused tests maximum
  - [x] 1.2 Update Content model with viewedBy field
    - Add `viewedBy: mongoose.Types.ObjectId[]` field to Content schema
    - Default value: empty array `[]`
    - Add index on viewedBy field for query performance
    - Document field purpose: track unique viewers per content item
    - Follow pattern from existing likedBy field in Content model
  - [x] 1.3 Update User model with lastLoginAt field
    - Add `lastLoginAt: Date` field to User schema
    - Document field purpose: track user login activity for active users metric
    - Field is optional initially, will be populated on next login
  - [x] 1.4 Update NextAuth callbacks to track lastLoginAt
    - Update signIn callback in `/src/lib/auth/auth-config.ts`
    - Set lastLoginAt to current date on successful login
    - Use User.findByIdAndUpdate to update timestamp atomically
    - Handle both new and returning users
  - [x] 1.5 Create database migration script
    - Create script at `/src/lib/db/migrations/add-analytics-fields.ts`
    - Add viewedBy field (empty array) to all existing Content documents
    - Add lastLoginAt field to all existing User documents (initialize with createdAt)
    - Migration should be idempotent (safe to run multiple times)
    - Log migration progress and results
  - [x] 1.6 Ensure database layer tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify schema changes are reflected correctly
    - Verify indexes are created
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- Content model has viewedBy field with proper index
- User model has lastLoginAt field
- NextAuth callbacks update lastLoginAt on login
- Migration script successfully updates existing documents

### API Layer

#### Task Group 2: Analytics API Endpoints
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1

- [x] 2.0 Complete analytics API endpoints
  - [x] 2.1 Write 2-8 focused tests for API endpoints
    - Test admin authentication requirement (401 for non-admin)
    - Test analytics data structure and response format
    - Test view tracking endpoint (unique view detection)
    - Test aggregation query results with mock data
    - Limit to 2-8 highly focused tests maximum
  - [x] 2.2 Create GET /api/admin/analytics route
    - Create route file at `/src/app/api/admin/analytics/route.ts`
    - Implement admin role verification using getServerSession
    - Return 401 if not authenticated, 403 if not admin role
    - Follow pattern from `/src/app/api/content/explore/route.ts` for auth
  - [x] 2.3 Implement overview metrics aggregation
    - Total content count: `Content.countDocuments()`
    - Active users count: Count users with lastLoginAt >= 30 days ago
    - Use efficient queries with proper date calculations
    - Return in response structure: `{ overview: { totalContent, activeUsers } }`
  - [x] 2.4 Implement popular tags aggregation
    - Use MongoDB aggregation pipeline:
      - $unwind tags array
      - $group by tag with count
      - $sort by count descending
      - $limit to 15 results
    - Return array: `[{ tag: 'javascript', count: 32 }, ...]`
    - Follow aggregation pattern from Feature #8 related content queries
  - [x] 2.5 Implement monthly submission trends aggregation
    - Query content from last 12 months using submittedAt field
    - Group by year and month using $year and $month operators
    - Return array sorted chronologically: `[{ month: '2024-01', count: 12 }, ...]`
    - Format month as 'YYYY-MM' string for chart consumption
  - [x] 2.6 Implement most downloaded content queries
    - Create three separate queries for date ranges:
      - Last 30 days: submittedAt >= 30 days ago
      - Last 90 days: submittedAt >= 90 days ago
      - All time: no date filter
    - Sort by downloadCount descending, limit to 10
    - Populate author with firstName, lastName, email, avatar
    - Return in structure: `{ mostDownloaded: { last30Days: [...], last90Days: [...], allTime: [...] } }`
    - Use lean() for better performance
  - [x] 2.7 Combine all analytics data in single response
    - Aggregate all metrics in parallel using Promise.all for performance
    - Return complete response structure as documented in spec.md
    - Add proper error handling for each aggregation
    - Log errors but continue with partial data if some queries fail
  - [x] 2.8 Create PATCH /api/content/[id]/view route
    - Create route file at `/src/app/api/content/[id]/view/route.ts`
    - Verify user authentication (return 401 if not authenticated)
    - Extract contentId from params and userId from session
    - Implement atomic unique view tracking (see sub-task 2.9)
    - Return: `{ success: true, viewCount: 15, isNewView: true }`
  - [x] 2.9 Implement atomic unique view tracking logic
    - Use $addToSet operator to add userId to viewedBy array (prevents duplicates)
    - Check if user was newly added by comparing array length before/after
    - Only increment viewCount if user was newly added to viewedBy
    - Use findByIdAndUpdate with { new: true } option
    - Ensure atomic operation to prevent race conditions
    - Follow pattern: Check viewedBy.includes(userId) to determine isNewView
  - [x] 2.10 Ensure API layer tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify admin authentication works correctly
    - Verify analytics endpoint returns proper data structure
    - Verify view tracking detects unique views
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- GET /api/admin/analytics returns all required metrics
- Admin authentication is enforced (403 for non-admin)
- PATCH /api/content/[id]/view tracks unique views correctly
- Aggregation queries execute efficiently (< 500ms each)

### Frontend Components

#### Task Group 3: Analytics Dashboard UI
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 2

- [x] 3.0 Complete analytics dashboard UI
  - [x] 3.1 Write 2-8 focused tests for UI components
    - Test admin access control (redirect for non-admin)
    - Test analytics dashboard renders all sections
    - Test date range filter interaction updates displayed data
    - Test popular tag click navigation to explore page
    - Limit to 2-8 highly focused tests maximum
  - [x] 3.2 Install Recharts library dependency
    - Run: `pnpm add recharts`
    - Run: `pnpm add -D @types/recharts`
    - Verify installation in package.json
  - [x] 3.3 Create admin layout wrapper
    - Create `/src/app/admin/layout.tsx`
    - Implement admin role verification using getCurrentUser()
    - Redirect non-admin users to home with error message
    - Provide consistent admin page structure (header, navigation if needed)
    - This establishes the first admin section pattern
  - [x] 3.4 Create analytics server page component
    - Create `/src/app/admin/analytics/page.tsx` as Server Component
    - Verify admin role using getCurrentUser() from `/src/lib/auth/session.ts`
    - Fetch analytics data from GET /api/admin/analytics
    - Handle loading state with proper error boundaries
    - Pass data to client component as props
    - Add page metadata (title: "Analytics Dashboard")
  - [x] 3.5 Create AnalyticsDashboard client component
    - Create `/src/components/admin/AnalyticsDashboard.tsx` with 'use client'
    - Accept analytics data as props from server component
    - Manage date range filter state for downloads section
    - Render all four main sections: overview, trends, tags, downloads
    - Use responsive grid layout following existing patterns
    - Follow layout pattern from explore page
  - [x] 3.6 Create overview metrics cards
    - Create MetricCard component in `/src/components/admin/MetricCard.tsx`
    - Display total content count and active users count
    - Use shadcn/ui Card components from `/src/components/ui/card.tsx`
    - Include descriptive labels and values
    - Use grid layout: 2 columns on tablet+, 1 column on mobile
    - Follow card pattern from dashboard landing page (Feature #3)
  - [x] 3.7 Implement popular tags section
    - Display top 15 tags with usage counts
    - Use shadcn/ui Badge components from `/src/components/ui/badge.tsx`
    - Make each tag clickable with onClick handler
    - Navigate to `/explore?tag=[tagname]` using next/navigation
    - Use responsive flex/grid layout for tags
    - Show tag name and count badge (e.g., "javascript (32)")
  - [x] 3.8 Create monthly trends chart component
    - Create MonthlyTrendsChart component in `/src/components/admin/MonthlyTrendsChart.tsx`
    - Use Recharts LineChart or BarChart component
    - Accept monthly data array as prop: `[{ month: '2024-01', count: 12 }, ...]`
    - Configure chart with proper axes, tooltips, and responsive container
    - Display last 12 months of data
    - Use Tailwind CSS for styling to match design system
    - Choose line or bar chart based on visual clarity preference
  - [x] 3.9 Create most downloaded content table
    - Display top 10 content items in table layout
    - Show columns: Title (linked to detail page), Author, Download Count
    - Implement date range filter dropdown above table
    - Use shadcn/ui Select component from `/src/components/ui/select.tsx`
    - Filter options: Last 30 days, Last 90 days, All time (default)
    - Update displayed data when filter changes (use state)
    - Make title clickable linking to `/content/[id]`
  - [x] 3.10 Implement responsive design
    - Mobile (320px - 768px): Single column stack
    - Tablet (768px - 1024px): 2-column grid for metrics
    - Desktop (1024px+): 3-4 column grid for metrics
    - Ensure chart is responsive using ResponsiveContainer from Recharts
    - Test layout on all breakpoints
    - Follow responsive patterns from existing pages
  - [x] 3.11 Add loading and error states
    - Implement loading skeleton using Suspense or loading.tsx
    - Add error boundary using error.tsx for error handling
    - Display user-friendly error messages
    - Follow Next.js App Router patterns for loading/error states
  - [x] 3.12 Update content detail page with view tracking
    - Update content detail page at `/src/app/content/[id]/page.tsx`
    - Add view tracking API call on page mount
    - Use useEffect in client component to call PATCH /api/content/[id]/view once
    - Only track for authenticated users (check session)
    - Call tracking endpoint with userId from session
    - Handle errors silently (don't block page load)
    - Update local viewCount state if isNewView is true
  - [x] 3.13 Ensure UI component tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify admin access control works
    - Verify all dashboard sections render
    - Verify interactive elements work (filters, navigation)
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- Admin users can access `/admin/analytics` dashboard
- Non-admin users are redirected appropriately
- All four sections display correctly with proper data
- Tags navigate to filtered explore page
- Monthly trends chart displays 12 months clearly
- Date range filter updates downloads table
- View tracking works on content detail pages
- Responsive design works on mobile, tablet, desktop

### Testing & Verification

#### Task Group 4: Test Review & Gap Analysis
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-3

- [x] 4.0 Review existing tests and fill critical gaps only
  - [x] 4.1 Review tests from Task Groups 1-3
    - Review the 8 tests written by database-engineer (Task 1.1) at /src/__tests__/database/analytics-schema.test.ts
    - Review the 9 tests written by api-engineer (Task 2.1) at /src/app/api/admin/analytics/__tests__/route.test.ts and /src/app/api/content/[id]/view/__tests__/route.test.ts
    - Review the 6 tests written by ui-designer (Task 3.1) at /src/__tests__/ui/analytics-dashboard.test.tsx
    - Total existing tests: 23 tests
    - Document test coverage for each layer
  - [x] 4.2 Analyze test coverage gaps for Analytics feature only
    - Identify critical user workflows lacking test coverage:
      - Admin viewing analytics dashboard end-to-end
      - Non-admin attempting to access analytics (authorization)
      - View tracking workflow (view content -> increment count)
      - Tag navigation workflow (click tag -> filter explore page)
      - Date filter workflow (change filter -> update downloads list)
    - Focus ONLY on gaps related to this spec's feature requirements
    - Do NOT assess entire application test coverage
    - Prioritize integration tests and end-to-end workflows
    - Skip edge cases unless business-critical
  - [x] 4.3 Write up to 10 additional strategic tests maximum
    - Integration test: Admin user fetches analytics and views dashboard
    - Integration test: View tracking increments count for new user only
    - Integration test: Duplicate view from same user doesn't increment
    - Integration test: Tag click navigates to explore with correct filter
    - Integration test: Date range filter updates downloads correctly
    - Integration test: Monthly trends shows correct 12-month data
    - Component test: Dashboard handles empty data gracefully
    - API test: Aggregation queries return correct data structure
    - Added 10 integration tests to fill identified critical gaps
    - Focus on integration points and end-to-end workflows
    - Do NOT write comprehensive coverage for all scenarios
  - [x] 4.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's feature
    - Tests from 1.1 (schema updates): 8 tests
    - Tests from 2.1 (API endpoints): 9 tests
    - Tests from 3.1 (UI components): 6 tests
    - Tests from 4.3 (integration tests): 10 tests
    - Total: 33 tests (within expected 16-34 range)
    - Do NOT run the entire application test suite
    - Verify all critical workflows pass
    - Document any test failures for debugging

**Acceptance Criteria:**
- All feature-specific tests pass (33 tests total)
- Critical user workflows for analytics feature are covered
- Exactly 10 additional tests added by testing-engineer
- Testing focused exclusively on this spec's feature requirements
- Admin access control is thoroughly tested
- View tracking unique detection is verified
- Integration between all layers is tested

## Execution Order

Recommended implementation sequence:
1. **Database Layer** (Task Group 1) - Schema updates and migrations foundation
2. **API Layer** (Task Group 2) - Analytics endpoints and view tracking logic
3. **Frontend UI** (Task Group 3) - Dashboard components and user interface
4. **Testing** (Task Group 4) - Gap analysis and integration testing

## Key Technical Decisions

### Database Approach
- **Unique View Tracking**: Use viewedBy array with $addToSet for atomic operations
- **Active Users**: Track via lastLoginAt field updated in NextAuth callbacks
- **Indexes**: Add index on viewedBy for performance, leverage existing indexes on tags, submittedAt

### API Design
- **Single Analytics Endpoint**: One GET /api/admin/analytics returns all metrics in single request
- **Parallel Aggregations**: Use Promise.all to fetch all metrics concurrently
- **Date Filtering**: Pre-compute downloads for three date ranges to avoid client-side filtering

### Frontend Architecture
- **Server + Client Components**: Server component for data fetching, client for interactivity
- **State Management**: Local state for date filter, no global state needed
- **Chart Library**: Recharts for declarative, responsive chart implementation
- **Admin Layout**: New admin section establishes pattern for future admin features

### Performance Targets
- Analytics page load: < 2 seconds with typical dataset (500 content items, 100 users)
- Aggregation queries: < 500ms each
- View tracking: < 100ms (atomic update operation)
- Chart rendering: < 300ms for 12 data points

## Dependencies and Prerequisites

### Required Libraries
- **Recharts**: Add via `pnpm add recharts @types/recharts`
- All other dependencies already in project

### Existing Features Used
- NextAuth.js authentication and session management
- Content and User models from previous features
- Explore page tag filtering (already implemented)
- shadcn/ui components (Card, Badge, Select, Button)
- MongoDB aggregation patterns from Feature #8

### Schema Verification Needed
- Verify admin role field exists in User model (confirmed: yes, 'user' | 'admin')
- Verify explore page supports tag query parameter (confirmed: yes, implemented)
- Verify Content model has required engagement fields (confirmed: yes, viewCount, downloadCount, likeCount)

## Success Criteria

### Functional Requirements Met
- Admin users can access `/admin/analytics` dashboard
- Non-admin users are properly restricted (403 Forbidden)
- Four metric sections display accurate, live data
- Popular tags navigate to filtered explore page results
- Monthly trends chart shows 12 months of submission data
- Most downloaded content updates when date filter changes
- Unique view tracking prevents duplicate counts per user
- View tracking updates on content detail page views

### Technical Requirements Met
- All aggregation queries use indexes and execute within 500ms
- No N+1 query problems in data fetching
- Atomic operations prevent race conditions in view tracking
- Admin role authorization consistent across all routes
- Responsive design works on mobile, tablet, and desktop
- Feature-specific tests pass with 33 tests total

### User Experience Requirements Met
- Dashboard is intuitive without additional documentation
- Loading states provide clear feedback during data fetch
- Error states display helpful messages
- Chart is readable and provides clear insights at a glance
- Tag navigation feels seamless and expected behavior
- Date range filter responds immediately to selection
- Dashboard loads within 2 seconds on typical datasets

## Out of Scope (Excluded from MVP)

- CSV export functionality (explicitly removed)
- Real-time analytics updates or WebSocket connections
- Background job scheduling or cron jobs for pre-computation
- Advanced analytics (retention rates, cohort analysis, engagement trends)
- Custom date range pickers (only predefined ranges)
- Analytics for comments or likes beyond basic counts
- User-level activity tracking (individual user dashboards)
- Dashboard customization or widget rearrangement
- Email reports or notifications
- Additional data visualizations beyond monthly trends chart
