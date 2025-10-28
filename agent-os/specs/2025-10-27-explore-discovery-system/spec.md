# Specification: Explore & Discovery System

## Goal
Enable users to browse, search, filter, and sort all published content with comprehensive filtering capabilities (content type, tags, author, date range), pagination via "Load More" button, and URL state management for shareable filtered views.

## User Stories
- As a user, I want to browse all available content so that I can discover relevant presentations, PDFs, and links
- As a user, I want to search for content by keywords so that I can quickly find specific topics
- As a user, I want to filter content by type, tags, author, and date range so that I can narrow down results to my needs
- As a user, I want to see active filters displayed as removable chips so that I can easily understand and modify my current filters
- As a user, I want to sort content by newest, most viewed, most liked, or most downloaded so that I can find the most relevant content
- As a user, I want to load more results progressively so that I can browse large result sets without overwhelming page loads
- As a user, I want filter state saved in the URL so that I can share filtered views with colleagues or bookmark them
- As a mobile user, I want filters accessible via a bottom drawer so that I have a comfortable filtering experience on small screens

## Core Requirements

### Functional Requirements
- Display grid of ContentCard components showing all published content (excluding archived)
- Implement keyword search with search button (not real-time) showing result count after search
- Provide multi-select content type filter (Presentation, PDF, Link)
- Provide multi-select tag filter with OR logic (matches ANY selected tag)
- Provide searchable single-select author filter displaying "FirstName LastName"
- Provide custom date range filter using shadcn/ui Calendar component
- Display active filters as dismissible Badge chips above content grid
- Support sorting by Newest First (default), Most Viewed, Most Liked, Most Downloaded
- Implement "Load More" pagination with loading spinner and progress counter (X of Y results)
- Show EmptyState when no content matches filters/search with "Clear filters" CTA
- Sync all filter state, search, sort, and pagination to URL query parameters
- Require authentication to access explore page (consistent with dashboard)

### Non-Functional Requirements
- Performance: Initial page load under 2 seconds, search/filter responses under 1 second
- Accessibility: WCAG 2.1 Level AA compliance with keyboard navigation and screen reader support
- Responsive: Mobile-first design with drawer filters on mobile, sidebar on desktop
- SEO: Proper metadata and Open Graph tags for explore page
- Usability: Smooth loading states with skeleton loaders, clear empty states, intuitive filter UI

## Visual Design

### Layout Structure
**Desktop (lg: 1024px+):**
- Filter sidebar on left (300px fixed width)
- Content grid on right (remaining space)
- Grid: 3 columns with gap-4 (lg:grid-cols-3)

**Tablet (sm: 640px - md: 768px):**
- Filters in bottom drawer/sheet
- Content grid: 2 columns with gap-6 (sm:grid-cols-2)

**Mobile (< 640px):**
- Filters in bottom drawer/sheet
- Content grid: 1 column with gap-4 (grid-cols-1)

### Key UI Elements
- Search bar with magnifying glass icon (left) and Search button (right)
- Result count display: "Showing X results" or "Showing X results for 'keyword'"
- Filter sidebar sections: Content Type, Tags, Author, Date Range (in that order)
- Active filter chips row above content grid with X button for removal
- "Filters" button on mobile showing active filter count badge
- Sort dropdown in header (right side)
- "Load More" button at bottom center with loading spinner
- Result counter: "X of Y results" above Load More button

### Responsive Breakpoints
- Mobile: Default (< 640px)
- Tablet: sm (640px+)
- Desktop: lg (1024px+)

## Reusable Components

### Existing Code to Leverage

**Models:**
- `src/lib/models/Content.ts`: Content model with all required fields (type, tags, author, submittedAt, viewCount, likeCount, downloadCount)
- `src/lib/models/User.ts`: User model for author filtering

**Components:**
- `src/components/ContentCard.tsx`: Already implemented with type icons, tags, author, engagement metrics - perfect for grid display
- `src/components/EmptyState.tsx`: For no results state with clear filters CTA
- `src/components/ui/card.tsx`: Card components for filter UI
- `src/components/ui/badge.tsx`: For active filter chips and mobile filter count badge
- `src/components/ui/button.tsx`: For search, filters, load more buttons
- `src/components/ui/input.tsx`: For search input and author search
- `src/components/ui/label.tsx`: For filter section labels
- `src/components/ui/dropdown-menu.tsx`: For sort dropdown (if needed)

**shadcn/ui Components to Install:**
- `calendar.tsx`: For date range picker (not yet installed)
- `sheet.tsx`: For mobile filter drawer (not yet installed)
- `checkbox.tsx`: For multi-select filters (if not installed)
- `popover.tsx`: For calendar display (if not installed)

**Utilities:**
- `src/lib/utils/dashboard.ts`: Pattern for fetching content with populated author (getLatestContent, getPopularContent)
- `src/lib/utils/tags.ts`: getUniqueTags() for tag filter options, normalizeTags() for processing

**API Patterns:**
- `src/app/api/content/submit/route.ts`: Authentication checks, error handling, validation patterns
- `src/app/api/content/tags/route.ts`: Existing endpoint for fetching unique tags

**Page Structure:**
- `src/app/page.tsx`: Grid layout pattern (grid-cols-1 sm:grid-cols-2 lg:grid-cols-3)

### New Components Required

**ExploreFilters Component (`src/components/ExploreFilters.tsx`):**
- Desktop sidebar and mobile drawer versions
- Props: activeFilters, onFilterChange callbacks
- Sections: Content Type (checkboxes), Tags (multi-select), Author (searchable dropdown), Date Range (calendar)
- Why new: Complex filter UI with multiple input types and state management specific to explore page

**FilterChips Component (`src/components/FilterChips.tsx`):**
- Displays active filters as dismissible badges
- Props: activeFilters, onRemoveFilter callback
- Shows type, tag, author, date range chips with X button
- Why new: Specific interaction pattern for active filter display not needed elsewhere

**SearchBar Component (`src/components/SearchBar.tsx`):**
- Search input with icon and submit button
- Props: value, onChange, onSearch, placeholder
- Handles form submission and displays search icon
- Why new: Specific search UI pattern with button (not real-time) not currently in codebase

**ContentGrid Component (`src/components/ContentGrid.tsx`):**
- Wrapper for ContentCard grid with responsive layout
- Props: content array, loading state, empty state
- Handles skeleton loaders during loading
- Why new: Reusable grid pattern with loading states for explore page

**LoadMoreButton Component (`src/components/LoadMoreButton.tsx`):**
- Button with loading spinner and result counter
- Props: onClick, loading, currentCount, totalCount, hasMore
- Displays "X of Y results" and disables when all loaded
- Why new: Specific pagination UI pattern not currently implemented

## Technical Approach

### Database

**Content Model (Existing):**
- Already has all required fields: type, tags, submittedAt, author (ObjectId), viewCount, likeCount, downloadCount
- Existing indexes support filtering and sorting:
  - Text index on title and description for search
  - Index on tags for filtering
  - Index on author for filtering
  - Index on submittedAt for sorting
- No schema changes needed

**Additional Index Consideration:**
- Compound index on (submittedAt, viewCount, likeCount, downloadCount) may improve sort performance if queries become slow
- Monitor query performance and add if needed

**Queries:**
- Search: `Content.find({ $text: { $search: query } })`
- Filter by type: `{ type: { $in: types } }`
- Filter by tags (OR logic): `{ tags: { $in: selectedTags } }`
- Filter by author: `{ author: authorId }`
- Filter by date range: `{ submittedAt: { $gte: startDate, $lte: endDate } }`
- Sort options:
  - Newest: `sort({ submittedAt: -1 })`
  - Most Viewed: `sort({ viewCount: -1 })`
  - Most Liked: `sort({ likeCount: -1 })`
  - Most Downloaded: `sort({ downloadCount: -1 })`
- Pagination: `skip(offset).limit(pageSize)`

### API

**New Endpoints:**

1. **GET /api/content/explore**
   - Purpose: Fetch filtered, sorted, paginated content
   - Auth: Required
   - Query Parameters:
     - `search` (string, optional): Keyword search
     - `types` (string, optional): Comma-separated content types (presentation,pdf,link)
     - `tags` (string, optional): Comma-separated tags (OR logic)
     - `author` (string, optional): Author ID
     - `dateFrom` (string, optional): ISO date string
     - `dateTo` (string, optional): ISO date string
     - `sort` (string, optional): Sort field (newest|mostViewed|mostLiked|mostDownloaded), default: newest
     - `page` (number, optional): Page number for pagination, default: 1
     - `limit` (number, optional): Items per page, default: 12
   - Response:
     ```json
     {
       "success": true,
       "data": {
         "content": [...],
         "pagination": {
           "page": 1,
           "limit": 12,
           "total": 42,
           "totalPages": 4,
           "hasMore": true
         }
       }
     }
     ```
   - Error codes: 401 (unauthorized), 400 (invalid parameters), 500 (server error)

2. **GET /api/content/authors** (New)
   - Purpose: Fetch list of authors who have submitted content (for author filter dropdown)
   - Auth: Required
   - Query Parameters:
     - `search` (string, optional): Search authors by name
   - Response:
     ```json
     {
       "success": true,
       "data": [
         { "id": "userId", "name": "FirstName LastName" }
       ]
     }
     ```
   - Error codes: 401 (unauthorized), 500 (server error)

**Reuse Existing Endpoint:**
- GET /api/content/tags: Already exists, returns unique tags for tag filter

### Frontend

**Page (`src/app/explore/page.tsx`):**
- Server Component for initial data fetch and SEO
- Layout: Container with responsive grid
- Desktop: Two-column grid (sidebar + content)
- Mobile: Single column with filter drawer
- Metadata: Title "Explore FrontHub Content", proper description and Open Graph tags
- Initial fetch: Load first page of content (sorted by newest)

**URL State Management:**
- Use Next.js `useSearchParams` and `useRouter` from 'next/navigation'
- Sync filter state to URL query parameters:
  - `?search=keyword`
  - `&types=presentation,pdf`
  - `&tags=react,typescript`
  - `&author=userId`
  - `&dateFrom=2024-01-01&dateTo=2024-12-31`
  - `&sort=mostViewed`
  - `&page=2`
- Client component wrapper for filter interactions
- Update URL on filter change, trigger new API call
- Parse URL params on page load to restore filter state

**ExploreFilters Component (`src/components/ExploreFilters.tsx`):**
- Client component: 'use client'
- Props: filters (object), onFilterChange (callback)
- Desktop: Render as left sidebar with Card component
- Mobile: Render inside Sheet component (bottom drawer)
- Sections:
  1. Content Type: Checkbox group for presentation, pdf, link
  2. Tags: Multi-select with search (use existing tags from API)
  3. Author: Searchable dropdown (combobox pattern) fetching from authors API
  4. Date Range: Two Calendar components (From and To) in Popover
- Apply filters immediately on change (no "Apply" button)
- Emit filter changes to parent via callback

**FilterChips Component (`src/components/FilterChips.tsx`):**
- Client component
- Props: activeFilters (object), onRemoveFilter (callback)
- Display Badge components for each active filter
- Include X button on each badge
- Format display:
  - Type: "Type: Presentation"
  - Tag: "Tag: React"
  - Author: "Author: John Doe"
  - Date: "Date: Jan 1, 2024 - Dec 31, 2024"
- Click X calls onRemoveFilter with filter key

**SearchBar Component (`src/components/SearchBar.tsx`):**
- Client component
- Form with Input (search icon inside) and Button
- Handle form submit to trigger search
- Props: onSearch callback, initialValue from URL
- Display result count after search: "Showing 42 results for 'react'"

**ContentGrid Component (`src/components/ContentGrid.tsx`):**
- Client or Server component (depending on usage)
- Props: content (array), loading (boolean)
- Render grid of ContentCard components
- Responsive grid classes: grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
- Show skeleton loaders when loading (12 skeleton cards)
- Show EmptyState when content.length === 0 and not loading

**LoadMoreButton Component (`src/components/LoadMoreButton.tsx`):**
- Client component
- Props: onClick, loading, currentCount, totalCount, hasMore
- Display "X of Y results"
- Button with loading spinner when fetching
- Disable when hasMore === false
- Show "No more results" message when all loaded

**Skeleton Loaders:**
- Create skeleton version of ContentCard showing gray rectangles
- Animate with pulse effect (Tailwind: animate-pulse)
- Match ContentCard layout for seamless transition

**Mobile Filter Drawer:**
- Use shadcn/ui Sheet component
- Trigger: "Filters" button with badge showing active filter count
- Slides up from bottom
- Close button at top
- Filters apply immediately (no separate Apply button)
- Close drawer on filter selection for better UX

**Styling:**
- Follow Tailwind conventions from existing components
- Mobile-first responsive classes with sm: and lg: breakpoints
- Multi-line class formatting for readability
- Consistent spacing with space-y-* utilities
- Dark mode support using dark: prefix
- Use existing color palette and design tokens

### Testing

**Unit Tests:**

**ExploreFilters Component:**
- Test filter UI rendering for all filter types
- Test checkbox, dropdown, calendar interactions
- Test filter change callbacks emit correct data
- Test mobile drawer open/close behavior
- Test author search functionality

**FilterChips Component:**
- Test badge rendering for each filter type
- Test X button click calls onRemoveFilter with correct key
- Test empty state (no chips) displays nothing
- Test badge formatting for different filter values

**SearchBar Component:**
- Test form submission triggers onSearch callback
- Test search input value updates
- Test result count display with different values
- Test search icon rendering

**ContentGrid Component:**
- Test grid rendering with content data
- Test skeleton loaders during loading state
- Test EmptyState display when no content
- Test responsive grid classes apply correctly

**LoadMoreButton Component:**
- Test button click triggers onClick callback
- Test loading spinner displays when loading
- Test button disables when hasMore is false
- Test result counter displays correct values

**Integration Tests:**

**Explore Page:**
- Test initial page load fetches and displays content
- Test URL params parsed correctly on load
- Test filter changes update URL and fetch new content
- Test search submission updates URL and content
- Test sort change updates content
- Test pagination "Load More" appends content
- Test multiple filters applied together
- Test filter removal updates content
- Test clear all filters resets to default state

**API Endpoint /api/content/explore:**
- Test authentication required
- Test all filter parameters work correctly
- Test search functionality
- Test sorting options return correct order
- Test pagination returns correct page and total
- Test invalid parameters return 400 error
- Test combination of multiple filters

**E2E Considerations:**
- Test full user flow: browse -> filter -> search -> sort -> load more
- Test URL sharing: Copy filtered URL, open in new tab, verify state restored
- Test mobile filter drawer interaction
- Test filter chip removal
- Test keyboard navigation through filters
- Test responsive layout on different screen sizes
- Test error handling (API failure, network error)

## Out of Scope

- Save searches or filter presets functionality
- Export filtered results to CSV or PDF
- Advanced filters (file size, download count range, view count range)
- Bulk actions on content (bulk download, bulk delete)
- Infinite scroll (using "Load More" button instead)
- Real-time search (search on typing - using button instead)
- Content recommendations based on user behavior
- Recently viewed content tracking
- Favorite/bookmark content functionality
- Advanced sorting (relevance score, trending)
- Filter analytics (most used filters, popular searches)
- Custom views or layouts (list view, compact grid)
- Content preview on hover
- Drag-and-drop content organization

## Success Criteria

- Users can browse all published content in a responsive grid layout
- Search by keyword returns relevant results with visible result count
- All filter types (type, tags, author, date) work correctly individually and in combination
- Active filters displayed as dismissible chips that remove filters on click
- Sort options correctly reorder content by newest, most viewed, most liked, most downloaded
- "Load More" pagination loads additional content smoothly with progress indicator
- All filter state synced to URL parameters for sharing and bookmarking
- Mobile filter drawer provides comfortable filtering experience on small screens
- Loading states with skeleton loaders provide clear feedback during data fetching
- Empty state with "Clear filters" CTA appears when no results match filters
- Page loads under 2 seconds initially, filter/search responses under 1 second
- Keyboard navigation and screen reader accessibility maintained (WCAG 2.1 Level AA)
- Authentication required and enforced for explore page access
- No console errors or warnings during normal operation
- All unit and integration tests pass successfully
