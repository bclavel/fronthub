# Spec Requirements: Analytics & Insights

## Initial Description
Feature #11: Analytics & Insights.

Feature description from roadmap:
- Admin-facing analytics dashboard showing total content count, active users, popular tags, and monthly submission trends
- View tracking with unique user detection
- Most downloaded content report
- CSV export for content inventory

## Requirements Discussion

### First Round Questions

**Q1:** Should the analytics dashboard be accessible only to users with an "admin" role?
**Answer:** Yes, admin-only access.

**Q2:** For "active users," should we define this as users who have logged in within the last 30 days?
**Answer:** Yes, active users = logged in within last 30 days.

**Q3:** For popular tags, should we display the top 10-15 most frequently used tags with a count of how many content items use each tag?
**Answer:** Yes, show top 10-15 popular tags with counts. These should be clickable and navigate to filtered explore results.

**Q4:** For monthly submission trends, should this be a visual chart (line/bar chart) showing the total number of submissions per month for the last 12 months?
**Answer:** Yes, use a chart (line or bar) showing last 12 months of submissions. Use Recharts library (already in tech stack for charting).

**Q5:** For view tracking with unique user detection, should we track one unique view per logged-in user per content item (lifetime), or should we reset view counts after a certain period?
**Answer:** Needs clarification - see follow-up questions below.

**Q6:** For the most downloaded content report, should this show the top 10 most downloaded items with filters for time ranges (last 30 days, last 90 days, all time)?
**Answer:** Yes, top 10 most downloaded with date range filters (last 30 days, last 90 days, all time).

**Q7:** For CSV export, should this export include all content metadata (title, author, type, tags, date, view count, download count, like count) in a single downloadable file?
**Answer:** CSV export removed from MVP scope.

**Q8:** Should the analytics dashboard show real-time data or cached data that updates periodically (e.g., every hour or on page refresh)?
**Answer:** Cached data that refreshes on page reload is sufficient for MVP. No need for real-time updates or scheduled background jobs.

**Q9:** Is there anything you explicitly want to exclude from this feature's scope?
**Answer:** Yes, exclude CSV export feature from MVP.

### Existing Code to Reference

**Similar Features Identified:**
No specific similar features were identified by the user for this analytics dashboard. However, the following existing patterns should be referenced:
- Authentication middleware for admin-only route protection (from Feature #1)
- MongoDB aggregation queries (used in Feature #8 for related content)
- Content schema and engagement metrics (viewCount, downloadCount, likeCount from Features #4 and #7)
- Explore page filtering (from Feature #5) - tag filtering needs verification

### Follow-up Questions

**Follow-up 1:** For view tracking, you mentioned "unique user detection." Should we:
- Track one view per user account per content item (lifetime tracking), OR
- Track unique views per day/week/month, OR
- Simply increment view count on each page load regardless of user?

**Answer:** Keep the existing view count field but change how it's incremented to only count unique users. Track unique views per user account lifetime (one view per user per content item, ever).

**Follow-up 2:** For popular tags being clickable, what should the navigation target be? Should clicking a tag take users to:
- `/explore?tag=[tagname]` with pre-filtered results, OR
- A dedicated tag detail page, OR
- Something else?

**Answer:** Navigate to `/explore?tag=[tagname]`. This should already be implemented in the explore page. If not, please add it as part of this feature.

**Follow-up 3:** Where should the analytics dashboard be accessible? Should it be at:
- `/admin/analytics` (new admin section), OR
- `/dashboard/analytics` (within existing dashboard area), OR
- Another route?

Also, are there other existing admin routes we should follow as a pattern?

**Answer:** Use `/admin/analytics` route. There are no existing admin routes yet, so this will be the first admin section.

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
No visual insights available - proceeding with text-based requirements only.

## Requirements Summary

### Functional Requirements

**Admin Analytics Dashboard (`/admin/analytics`)**
- Create new admin-only route at `/admin/analytics`
- Implement role-based access control (admin role only)
- Display comprehensive analytics sections:
  1. Overview metrics section
  2. Monthly trends visualization
  3. Popular tags section
  4. Most downloaded content report

**Overview Metrics Section**
- Total content count (all time)
- Active users count (users logged in within last 30 days)
- Popular tags display (top 10-15 with usage counts)
- Each tag should be clickable, navigating to `/explore?tag=[tagname]`

**Monthly Submission Trends**
- Visual chart using Recharts library
- Display last 12 months of submission data
- Show total submissions per month
- Chart type: line or bar chart (developer's choice based on clarity)

**View Tracking Enhancement**
- Modify existing view tracking system to detect unique users
- Track one view per user account per content item (lifetime)
- Store array of user IDs who have viewed each content item
- Update Content schema to include `viewedBy: ObjectId[]` field
- Only increment viewCount when a new unique user views the content

**Most Downloaded Content Report**
- Display top 10 most downloaded content items
- Include date range filter dropdown:
  - Last 30 days
  - Last 90 days
  - All time (default)
- Show content title, author, download count, and link to detail page

**Explore Page Tag Filtering**
- Verify if `/explore?tag=[tagname]` filtering exists
- If not implemented, add tag query parameter support to explore page
- Pre-filter content by selected tag when tag query parameter is present

**Data Refresh Strategy**
- All analytics data computed on page load
- No background jobs or scheduled updates required for MVP
- Data refreshes when user reloads the page
- Use MongoDB aggregation queries for efficient computation

### Reusability Opportunities

**Authentication & Authorization:**
- Reuse existing NextAuth.js middleware from Feature #1
- Extend middleware to check for admin role
- Pattern: Similar to protected route middleware, but with role checking

**MongoDB Queries:**
- Reference aggregation patterns from Feature #8 (Related Content)
- Use existing Content and User schemas
- Leverage indexed fields for performant queries (viewCount, downloadCount, tags)

**UI Components:**
- Use existing shadcn/ui components for dashboard layout
- Reuse card components from dashboard landing page (Feature #3)
- Leverage Tailwind CSS utility classes for consistent styling

**Explore Page Integration:**
- Reference existing search and filter implementation from Feature #5
- Extend URL query parameter handling to support tag filtering
- Reuse tag display and navigation patterns

### Scope Boundaries

**In Scope:**
- Admin-only analytics dashboard at `/admin/analytics`
- Overview metrics: total content, active users, popular tags with navigation
- Monthly submission trends chart (12 months, Recharts)
- Modified view tracking (unique views per user lifetime)
- Most downloaded content report with date filters
- Tag filtering on explore page (verify and add if missing)
- Data computed on page load (no background jobs)

**Out of Scope:**
- CSV export functionality (removed from MVP)
- Real-time analytics updates
- Background job scheduling or cron jobs
- Advanced analytics (retention rates, user engagement over time, cohort analysis)
- Custom date range selection (only predefined ranges for MVP)
- Analytics for comments, likes, or other engagement metrics beyond views/downloads
- User-level analytics (individual user activity tracking)
- Dashboard customization or personalization
- Email reports or notifications
- Data visualization beyond the monthly trends chart

**Future Enhancements (Post-MVP):**
- CSV export for content inventory
- Real-time analytics with periodic refresh
- Advanced engagement metrics and trends
- Custom date range pickers
- More detailed user activity reports
- Email digest of weekly/monthly analytics

### Technical Considerations

**Database Schema Changes:**
- Extend Content schema to add `viewedBy: ObjectId[]` field for unique view tracking
- Create database migration to add this field to existing content documents
- Ensure atomic operations when updating viewedBy array to prevent race conditions

**MongoDB Aggregation Queries:**
- Total content count: Simple count on Content collection
- Active users: Count users with last login date within 30 days (requires tracking lastLoginAt in User schema)
- Popular tags: Aggregation pipeline to unwind tags array, group by tag, count, sort, and limit to top 10-15
- Monthly trends: Aggregation pipeline grouping by month/year from submittedAt field for last 12 months
- Most downloaded: Sort by downloadCount with date filtering on submittedAt or separate downloadedAt tracking

**Authentication & Authorization:**
- Check user role in server component or API route before rendering dashboard
- Redirect non-admin users to unauthorized page or home page
- Ensure admin role is properly set in User schema and session token

**Performance Optimization:**
- Use MongoDB indexes on frequently queried fields (submittedAt, downloadCount, tags)
- Consider caching aggregation results if queries are slow (optional optimization)
- Limit result sets appropriately (top 10-15 for tags, top 10 for downloads)

**Explore Page Tag Filtering:**
- Add support for `tag` query parameter in explore page
- Filter content where tags array includes the specified tag value
- Maintain existing search and filter state when tag parameter is present
- Ensure tag filtering works with case-insensitive matching

**Technology Stack Alignment:**
- Use Recharts for chart visualization (already mentioned in tech stack for analytics)
- NextAuth.js for admin role verification
- MongoDB aggregation pipelines for efficient data queries
- Tailwind CSS and shadcn/ui for UI components
- React Hook Form and Zod for any filter form validation (if needed)

**Dependency Notes:**
- This feature depends on existing user authentication system (Feature #1)
- Requires Content and User schemas from previous features (Features #2, #4, #7)
- May require extending explore page functionality (Feature #5) if tag filtering not implemented
- Requires tracking lastLoginAt field in User schema (verify if exists, add if needed)

### Key Decisions Made

1. **Admin Access Only:** Dashboard restricted to users with admin role in User schema
2. **Route Location:** First admin section at `/admin/analytics`, establishing new admin area pattern
3. **View Tracking Approach:** Lifetime unique views per user (track once per user forever)
4. **Data Refresh Strategy:** On-demand (page reload), no background processing for MVP
5. **Chart Library:** Recharts for monthly trends visualization
6. **CSV Export:** Explicitly removed from MVP scope
7. **Tag Navigation:** Popular tags link to `/explore?tag=[tagname]` for filtered results
8. **Download Report Ranges:** Predefined options only (30 days, 90 days, all time)
9. **Active Users Definition:** Users with login activity in last 30 days
10. **Popular Tags Display:** Top 10-15 tags with usage counts, all clickable

### Implementation Dependencies

**Required Before Development:**
1. Verify if `lastLoginAt` field exists in User schema (needed for active users count)
2. Check if `/explore?tag=[tagname]` filtering is already implemented
3. Confirm admin role field exists in User schema and is properly set for admin users

**Schema Updates Needed:**
1. Add `viewedBy: ObjectId[]` to Content schema for unique view tracking
2. Add `lastLoginAt: Date` to User schema if not already present
3. Consider adding `downloadedAt: Date[]` to Content schema for time-based download filtering (optional)

**Explore Page Enhancement:**
If tag filtering not implemented, add:
- Query parameter parsing for `tag` parameter
- Content filtering logic to match tag value
- UI indication that results are filtered by tag
- Clear filter or "show all" option
