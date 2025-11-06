# Specification: Analytics & Insights Dashboard

## Goal

Create an admin-only analytics dashboard at `/admin/analytics` that provides key platform metrics including content statistics, user activity, popular tags with navigation, monthly submission trends visualization, and most downloaded content reports with date filtering.

## User Stories

- As an admin, I want to view total content count and active users so that I understand platform growth and engagement
- As an admin, I want to see popular tags with click-through navigation so that I can explore trending topics
- As an admin, I want to visualize monthly submission trends over the last 12 months so that I can identify content submission patterns
- As an admin, I want to track unique views per content item so that view counts accurately reflect distinct user engagement
- As an admin, I want to see most downloaded content with date range filters so that I can identify popular resources over different time periods

## Core Requirements

### Functional Requirements

**Admin Access Control**
- Restrict dashboard access to users with admin role only
- Redirect non-admin users to unauthorized page or home
- Verify admin role using NextAuth session data

**Overview Metrics Section**
- Display total content count (all time)
- Display active users count (users logged in within last 30 days)
- Show top 10-15 most popular tags with usage counts
- Make tags clickable, navigating to `/explore?tag=[tagname]` with pre-filtered results

**Monthly Submission Trends Chart**
- Visualize last 12 months of content submissions
- Use Recharts library for chart rendering
- Display total submissions per month
- Choose line or bar chart based on visual clarity

**Unique View Tracking System**
- Track one view per user account per content item (lifetime)
- Store array of user IDs who have viewed each content item
- Only increment viewCount when a new unique user views content
- Ensure atomic operations to prevent race conditions

**Most Downloaded Content Report**
- Display top 10 most downloaded content items
- Include date range filter dropdown with predefined options:
  - Last 30 days
  - Last 90 days
  - All time (default)
- Show content title, author, download count, and link to detail page

**Data Refresh Strategy**
- Compute all analytics data on page load
- No background jobs or scheduled updates required
- Data refreshes when user reloads the page

### Non-Functional Requirements

**Performance**
- Analytics page should load within 2 seconds
- Use MongoDB indexes on frequently queried fields
- Optimize aggregation pipelines for efficient computation
- Limit result sets appropriately (top 10-15 for tags, top 10 for downloads)

**Security**
- Implement role-based access control at route level
- Validate admin role in both server component and API endpoints
- Prevent unauthorized access to analytics data

**Usability**
- Display clear metric labels and tooltips
- Use responsive design for mobile and tablet access
- Provide loading states during data computation
- Handle error states gracefully

## Visual Design

No mockups provided. Follow existing dashboard patterns:

**Layout Structure**
- Container with max-width and padding
- Grid layout for metric cards
- Full-width chart section
- Table layout for most downloaded content

**Responsive Breakpoints**
- Mobile: Single column stack
- Tablet: 2-column grid for metrics
- Desktop: 3-4 column grid for metrics

**UI Components**
- Card components for metric display (similar to dashboard landing page from Feature #3)
- shadcn/ui components for consistent styling
- Recharts for monthly trends visualization
- Badge components for tags display
- Dropdown/Select component for date range filter
- Tailwind CSS utility classes for spacing and responsive design

## Reusable Components

### Existing Code to Leverage

**Authentication & Authorization**
- `getCurrentUser()` from `/src/lib/auth/session.ts` - Get current user session
- `getServerSession()` with `authOptions` - Verify authentication in API routes
- User model with role field ('user' | 'admin') - Already includes admin role support
- Pattern: Check `session.user.role === 'admin'` for authorization

**Database Models**
- Content model (`/src/lib/models/Content.ts`) - Has viewCount, downloadCount, likeCount, tags, submittedAt
- User model (`/src/lib/models/User.ts`) - Has role field, timestamps (createdAt, updatedAt)
- Existing indexes on Content: tags, author, submittedAt, viewCount, downloadCount

**MongoDB Aggregation Patterns**
- Reference aggregation pipeline from `/src/app/api/content/author/[authorId]/route.ts`
- Uses stages: $match, $addFields, $sort, $limit, $lookup, $unwind, $project
- Pattern for tag counting: Use $unwind on tags array, $group by tag, $count

**Explore Page Tag Filtering**
- Already implemented in `/src/app/explore/page.tsx` and `/src/app/api/content/explore/route.ts`
- Accepts `tag` query parameter via `/explore?tag=[tagname]`
- Uses URL param parsing from `/src/lib/utils/urlParams.ts`
- Filter logic: `query.tags = { $in: tags }` in MongoDB query

**UI Components (shadcn/ui)**
- Card component from `/src/components/ui/card.tsx`
- Button component from `/src/components/ui/button.tsx`
- Badge component from `/src/components/ui/badge.tsx`
- Popover, Dialog, Avatar, Label components available
- Existing responsive layout patterns from explore and profile pages

### New Components Required

**Admin Layout Wrapper**
- New component to wrap admin pages with role check
- Redirects non-admin users
- Provides consistent admin navigation structure
- Reason: No existing admin section, first admin feature

**Analytics Metric Card**
- Reusable card component for displaying metrics
- Shows label, value, and optional icon
- Reason: Specific to analytics dashboard, not a general card

**Monthly Trends Chart Component**
- Recharts-based visualization component
- Configurable for line or bar chart
- Accepts monthly data array as prop
- Reason: New charting requirement, Recharts not yet used in codebase

**Date Range Filter Component**
- Dropdown/Select for predefined date ranges
- Manages filter state and triggers data refetch
- Reason: Specific filtering pattern for analytics

**Analytics API Route Handler**
- New route: `/api/admin/analytics`
- Returns all analytics data in single response
- Reason: Aggregates multiple metrics efficiently

## Technical Approach

### Database Schema Changes

**Content Model Extension**
- Add `viewedBy: mongoose.Types.ObjectId[]` field to track unique viewers
- Default value: empty array `[]`
- Indexed for query performance
- Migration: Add field to existing documents with default empty array

**User Model Extension**
- Add `lastLoginAt: Date` field to track login activity
- Update on successful login via NextAuth callbacks
- Migration: Initialize with `createdAt` value for existing users

### API Endpoints

**GET /api/admin/analytics**

Purpose: Fetch all analytics data in single request

Authentication: Required (admin role only)

Response Structure:
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalContent": 150,
      "activeUsers": 45
    },
    "popularTags": [
      { "tag": "javascript", "count": 32 },
      { "tag": "react", "count": 28 }
    ],
    "monthlyTrends": [
      { "month": "2024-01", "count": 12 },
      { "month": "2024-02", "count": 15 }
    ],
    "mostDownloaded": {
      "last30Days": [...],
      "last90Days": [...],
      "allTime": [...]
    }
  }
}
```

Query Parameters: None (returns all data)

**PATCH /api/content/[id]/view**

Purpose: Track unique content view

Authentication: Required

Request Body:
```json
{
  "userId": "user_id_string"
}
```

Response:
```json
{
  "success": true,
  "viewCount": 15,
  "isNewView": true
}
```

Logic:
- Check if userId exists in content.viewedBy array
- If not present: add userId to viewedBy, increment viewCount
- Use atomic update operation: `$addToSet` for viewedBy, conditional `$inc` for viewCount
- Return updated viewCount and whether view was new

### Frontend Implementation

**Page Component: /app/admin/analytics/page.tsx**
- Server Component with authentication check
- Verify admin role using `getCurrentUser()`
- Fetch analytics data from API
- Pass data to client components for interactivity
- Handle unauthorized access with redirect

**Client Component: AnalyticsDashboard**
- Receives initial data as props
- Manages date range filter state for downloads section
- Handles chart interactions
- Renders metric cards, chart, and tables

**Layout Structure**
```
/app/admin/layout.tsx (new)
  - Admin navigation
  - Role verification
  - Consistent admin page wrapper

/app/admin/analytics/page.tsx (new)
  - Server component
  - Data fetching
  - Authorization check

/components/admin/AnalyticsDashboard.tsx (new)
  - Client component
  - Interactive UI
  - Date filter management
```

### MongoDB Aggregation Queries

**Total Content Count**
```javascript
const totalContent = await Content.countDocuments();
```

**Active Users Count**
```javascript
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

const activeUsers = await User.countDocuments({
  lastLoginAt: { $gte: thirtyDaysAgo }
});
```

**Popular Tags**
```javascript
const popularTags = await Content.aggregate([
  { $unwind: '$tags' },
  { $group: { _id: '$tags', count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: 15 },
  { $project: { _id: 0, tag: '$_id', count: 1 } }
]);
```

**Monthly Submission Trends**
```javascript
const twelveMonthsAgo = new Date();
twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

const monthlyTrends = await Content.aggregate([
  { $match: { submittedAt: { $gte: twelveMonthsAgo } } },
  {
    $group: {
      _id: {
        year: { $year: '$submittedAt' },
        month: { $month: '$submittedAt' }
      },
      count: { $sum: 1 }
    }
  },
  { $sort: { '_id.year': 1, '_id.month': 1 } },
  {
    $project: {
      _id: 0,
      month: {
        $concat: [
          { $toString: '$_id.year' },
          '-',
          { $toString: '$_id.month' }
        ]
      },
      count: 1
    }
  }
]);
```

**Most Downloaded Content (with date filtering)**
```javascript
// For last 30 days
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

const mostDownloaded = await Content.find({
  submittedAt: { $gte: thirtyDaysAgo }
})
  .sort({ downloadCount: -1 })
  .limit(10)
  .populate('author', 'firstName lastName email avatar')
  .lean();
```

### Unique View Tracking Implementation

**Content Detail Page Update**
- Add view tracking API call on component mount
- Only track for authenticated users
- Use useEffect to call tracking endpoint once per page load

**Atomic Update Operation**
```javascript
const result = await Content.findByIdAndUpdate(
  contentId,
  {
    $addToSet: { viewedBy: userId }, // Only adds if not present
  },
  { new: true }
);

// Check if user was added (new view)
const isNewView = result.viewedBy.includes(userId) &&
  originalViewedBy.length < result.viewedBy.length;

if (isNewView) {
  await Content.findByIdAndUpdate(contentId, {
    $inc: { viewCount: 1 }
  });
}
```

### Testing Strategy

**Unit Tests**
- Test aggregation query results with mock data
- Test role-based authorization logic
- Test unique view tracking logic (add vs skip)
- Test date range filtering for downloads

**Integration Tests**
- Test `/api/admin/analytics` endpoint with admin user
- Test unauthorized access (non-admin user)
- Test view tracking endpoint with duplicate views
- Test tag click navigation to explore page

**Component Tests**
- Test AnalyticsDashboard renders all sections
- Test date range filter interaction
- Test tag click navigation
- Test loading and error states

## Dependencies and Installation

**Add Recharts Library**
```bash
pnpm add recharts
pnpm add -D @types/recharts
```

**No other new dependencies required** - All other functionality uses existing packages.

## Implementation Plan

### Phase 1: Database Schema Updates
1. Update Content model with `viewedBy` field
2. Update User model with `lastLoginAt` field
3. Create database migration script
4. Update NextAuth callbacks to track lastLoginAt

### Phase 2: API Development
1. Create `/api/admin/analytics` route
2. Implement aggregation queries for all metrics
3. Create `/api/content/[id]/view` tracking endpoint
4. Add role-based authorization middleware

### Phase 3: Frontend Components
1. Create admin layout wrapper
2. Build analytics dashboard page component
3. Create metric card components
4. Implement Recharts monthly trends chart
5. Build date range filter component
6. Create most downloaded content table

### Phase 4: View Tracking Integration
1. Update content detail page with view tracking
2. Test unique view detection
3. Verify viewCount updates correctly

### Phase 5: Testing & Refinement
1. Write unit tests for aggregation queries
2. Write integration tests for API endpoints
3. Write component tests for dashboard
4. Performance testing with large datasets
5. Visual QA and responsive design verification

## Out of Scope

**Excluded from MVP**
- CSV export functionality (explicitly removed)
- Real-time analytics updates
- Background job scheduling or cron jobs
- Advanced analytics (retention rates, cohort analysis, user engagement trends)
- Custom date range pickers (only predefined ranges)
- Analytics for comments or likes beyond basic counts
- User-level activity tracking (individual user dashboards)
- Dashboard customization or widget rearrangement
- Email reports or notifications
- Additional data visualizations beyond monthly trends chart

**Future Enhancements**
- CSV export for content inventory
- Real-time analytics with WebSocket updates
- Scheduled background jobs for pre-computed metrics
- Advanced engagement metrics and trends analysis
- Custom date range selection with calendar picker
- Detailed user activity reports
- Weekly/monthly analytics email digests
- Additional charts (tag trends over time, user growth, engagement rates)
- Dashboard customization (drag-and-drop widgets)
- Comparison metrics (month-over-month, year-over-year)

## Success Criteria

**Functional Success**
- Admin users can access `/admin/analytics` dashboard
- Non-admin users are redirected with appropriate error message
- All four metric sections display accurate data
- Tags navigate correctly to filtered explore page results
- Monthly trends chart visualizes 12 months of data clearly
- Most downloaded content updates when date range filter changes
- Unique view tracking prevents duplicate counts per user
- Dashboard loads within 2 seconds with typical dataset (500 content items, 100 users)

**Technical Success**
- All aggregation queries use indexes and execute within 500ms
- No N+1 query problems in data fetching
- Atomic operations prevent race conditions in view tracking
- Admin role authorization works consistently across all routes
- Responsive design works on mobile, tablet, and desktop
- All tests pass with >80% code coverage for new code

**User Experience Success**
- Dashboard is intuitive without additional documentation
- Loading states provide clear feedback during data fetch
- Error states display helpful messages
- Chart is readable and provides clear insights
- Tag navigation feels seamless and expected
- Date range filter responds immediately to selection
