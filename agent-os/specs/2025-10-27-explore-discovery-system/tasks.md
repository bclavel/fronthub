# Task Breakdown: Explore & Discovery System

## Overview
Total Task Groups: 7
Assigned Implementers: api-engineer, ui-designer, testing-engineer

## Task List

### Dependencies & Setup

#### Task Group 1: shadcn/ui Components Installation and Utilities
**Assigned implementer:** ui-designer
**Dependencies:** None

- [x] 1.0 Complete dependencies installation and setup
  - [x] 1.1 Install required shadcn/ui components
    - Run: `npx shadcn-ui@latest add calendar`
    - Run: `npx shadcn-ui@latest add sheet`
    - Run: `npx shadcn-ui@latest add checkbox`
    - Run: `npx shadcn-ui@latest add popover`
    - Verify components installed in `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/`
    - Components needed for: date range picker, mobile filter drawer, multi-select filters
  - [x] 1.2 Verify existing shadcn/ui components available
    - Confirm availability of: card, badge, button, input, label, dropdown-menu
    - These components are already used in ContentCard and EmptyState
    - No installation needed if already present
  - [x] 1.3 Create URL query parameter utility functions
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/utils/urlParams.ts`
    - Function: `parseExploreFilters(searchParams)` to convert URL params to filter object
    - Function: `buildExploreUrl(filters)` to convert filter object to URL query string
    - Handle parsing of: search, types (comma-separated), tags (comma-separated), author, dateFrom, dateTo, sort, page
    - Follow utility patterns from existing codebase
    - Export functions for use in explore page
  - [x] 1.4 Create filter state types
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/types/explore.ts`
    - Define TypeScript interfaces for:
      - `ExploreFilters` (types, tags, author, dateFrom, dateTo, search, sort, page)
      - `PaginationData` (page, limit, total, totalPages, hasMore)
      - `ExploreContentResponse` (content array, pagination object)
    - Export all types for use across components

**Acceptance Criteria:**
- All required shadcn/ui components (calendar, sheet, checkbox, popover) successfully installed
- URL parameter utility functions created and properly typed
- Filter state types defined and exported
- No TypeScript errors in utility files
- Setup complete without affecting existing functionality

---

### API Layer

#### Task Group 2: Explore Content API Endpoint
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1

- [x] 2.0 Complete explore content API endpoint
  - [x] 2.1 Write 2-8 focused tests for explore endpoint
    - Test authenticated user can fetch content with filters
    - Test authentication requirement (401 when not authenticated)
    - Test search query filters content correctly
    - Test type filter (single and multiple types)
    - Test tag filter with OR logic (matches ANY selected tag)
    - Test pagination returns correct page and total
    - Skip: Testing all filter combinations, date range edge cases, sort performance
  - [x] 2.2 Create GET /api/content/explore endpoint
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/explore/route.ts`
    - Verify authentication using getServerSession from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/auth/auth-config.ts`
    - Return 401 if not authenticated
    - Parse query parameters:
      - `search` (string, optional): Keyword search
      - `types` (string, optional): Comma-separated types (presentation,pdf,link)
      - `tags` (string, optional): Comma-separated tags
      - `author` (string, optional): Author ID
      - `dateFrom` (string, optional): ISO date string
      - `dateTo` (string, optional): ISO date string
      - `sort` (string, optional): newest|mostViewed|mostLiked|mostDownloaded (default: newest)
      - `page` (number, optional): Page number (default: 1)
      - `limit` (number, optional): Items per page (default: 12)
    - Validate parameters using Zod schema
    - Connect to database using connectDB
    - Build MongoDB query object:
      - Search: Use `{ $text: { $search: query } }` if search provided
      - Types: Use `{ type: { $in: types.split(',') } }` if types provided
      - Tags: Use `{ tags: { $in: tags.split(',') } }` if tags provided (OR logic)
      - Author: Use `{ author: mongoose.Types.ObjectId(author) }` if author provided
      - Date range: Use `{ submittedAt: { $gte: new Date(dateFrom), $lte: new Date(dateTo) } }` if dates provided
    - Apply sort based on sort parameter:
      - newest: `sort({ submittedAt: -1 })`
      - mostViewed: `sort({ viewCount: -1 })`
      - mostLiked: `sort({ likeCount: -1 })`
      - mostDownloaded: `sort({ downloadCount: -1 })`
    - Implement pagination:
      - Calculate offset: `(page - 1) * limit`
      - Use `skip(offset).limit(limit)`
      - Get total count with same filters
    - Populate author field with firstName, lastName, email
    - Follow pattern from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/utils/dashboard.ts` getLatestContent function
    - Return response:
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
    - Follow error handling pattern from existing API endpoints
  - [x] 2.3 Ensure explore endpoint tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify filtering, sorting, pagination work correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- GET /api/content/explore endpoint successfully filters content by all parameters
- Search functionality works with MongoDB text index
- Tag filter uses OR logic (matches ANY selected tag)
- Pagination returns correct page, total, and hasMore values
- Sort options return content in correct order
- Author data is populated in response
- Proper authentication and validation implemented
- Returns appropriate HTTP status codes (200, 401, 400, 500)

---

#### Task Group 3: Authors List API Endpoint
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 2

- [x] 3.0 Complete authors list API endpoint
  - [x] 3.1 Write 2-8 focused tests for authors endpoint
    - Test authenticated user can fetch list of authors
    - Test authentication requirement (401 when not authenticated)
    - Test authors are unique (no duplicates)
    - Test authors with search filter
    - Test only authors with content are returned
    - Skip: Testing author ordering, pagination, edge cases
  - [x] 3.2 Create GET /api/content/authors endpoint
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/authors/route.ts`
    - Verify authentication using getServerSession
    - Return 401 if not authenticated
    - Parse query parameters:
      - `search` (string, optional): Search authors by name
    - Connect to database using connectDB
    - Query Content collection to get distinct author IDs:
      - Use `Content.distinct('author')` to get unique author IDs
      - This ensures only authors with submitted content are returned
    - Fetch User documents for these author IDs
    - If search parameter provided:
      - Filter users by name using regex: `{ $or: [{ firstName: { $regex: search, $options: 'i' } }, { lastName: { $regex: search, $options: 'i' } }] }`
    - Project only needed fields: id, firstName, lastName
    - Map results to format: `{ id: userId, name: "FirstName LastName" }`
    - Sort alphabetically by name
    - Return response:
      ```json
      {
        "success": true,
        "data": [
          { "id": "userId", "name": "FirstName LastName" }
        ]
      }
      ```
    - Follow error handling pattern from existing API endpoints
  - [x] 3.3 Ensure authors endpoint tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify authors list and search work correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- GET /api/content/authors endpoint returns unique list of authors
- Only authors who have submitted content are included
- Search functionality filters authors by first or last name
- Authors sorted alphabetically by full name
- Response format matches expected structure with id and name
- Proper authentication implemented
- Returns appropriate HTTP status codes (200, 401, 500)

---

### Filter Components

#### Task Group 4: ExploreFilters Component
**Assigned implementer:** ui-designer
**Dependencies:** Task Groups 2, 3

- [x] 4.0 Complete ExploreFilters component
  - [x] 4.1 Write 2-8 focused tests for ExploreFilters
    - Test component renders all filter sections (Type, Tags, Author, Date)
    - Test checkbox selection for content types
    - Test tag multi-select interaction
    - Test author dropdown with search
    - Test date range picker selection
    - Test filter changes trigger onFilterChange callback
    - Skip: Testing all filter combinations, mobile drawer behavior, edge cases
  - [x] 4.2 Create ExploreFilters component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ExploreFilters.tsx`
    - Mark as client component with 'use client' directive
    - Props interface:
      ```typescript
      interface ExploreFiltersProps {
        filters: {
          types: string[];
          tags: string[];
          author: string | null;
          dateFrom: string | null;
          dateTo: string | null;
        };
        onFilterChange: (filterKey: string, value: any) => void;
        onClearFilters: () => void;
        isMobile?: boolean;
      }
      ```
    - Import required components: Card, CardHeader, CardTitle, CardContent, Checkbox, Label, Popover, Calendar, Badge, Button
    - Import icons from lucide-react: Filter, X, CalendarIcon, Search
    - Section 1: Content Type Filter
      - Label: "Content Type"
      - Checkboxes for: Presentation, PDF, Link
      - Use Checkbox component from shadcn/ui
      - On change: call `onFilterChange('types', updatedTypesArray)`
      - Follow checkbox pattern from shadcn/ui documentation
    - Section 2: Tags Filter
      - Label: "Tags"
      - Fetch available tags from GET /api/content/tags
      - Display as checkbox list (multi-select)
      - Add search input to filter tags list
      - On change: call `onFilterChange('tags', updatedTagsArray)`
      - Show selected count badge
    - Section 3: Author Filter
      - Label: "Author"
      - Searchable dropdown (combobox pattern)
      - Fetch authors from GET /api/content/authors with search parameter
      - Display as "FirstName LastName"
      - Single select (clear previous on new selection)
      - On change: call `onFilterChange('author', authorId)`
      - Show clear button when author selected
    - Section 4: Date Range Filter
      - Label: "Date Range"
      - Two date inputs: "From" and "To"
      - Use Popover + Calendar components
      - Calendar icon button to open popover
      - Display selected dates in readable format
      - On change: call `onFilterChange('dateFrom', date)` and `onFilterChange('dateTo', date)`
      - Show clear button when dates selected
    - Add "Clear All Filters" button at bottom
      - Only show if any filters active
      - On click: call `onClearFilters()`
      - Use Button variant="outline"
    - Styling:
      - Desktop: Render as Card with fixed width (300px)
      - Mobile: Same content, but will be wrapped in Sheet by parent
      - Use space-y-6 for section spacing
      - Use space-y-3 for items within sections
      - Follow Tailwind multi-line formatting from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/frontend/css.md`
      - Implement dark mode support with dark: prefix
    - Accessibility:
      - Add aria-label to all interactive elements
      - Use proper label associations with htmlFor
      - Add aria-expanded for dropdowns and popovers
      - Follow WCAG 2.1 Level AA standards
  - [x] 4.3 Ensure ExploreFilters component tests pass
    - Run ONLY the 2-8 tests written in 4.1
    - Verify filter UI and interactions work correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 4.1 pass
- All four filter sections render correctly
- Content type checkboxes work with multi-select
- Tag filter allows multi-select with search
- Author dropdown is searchable and single-select
- Date range picker allows selecting from and to dates
- Filter changes trigger callbacks with correct data
- Clear All Filters button resets all filters
- Component matches existing design patterns
- Proper ARIA labels for accessibility
- Dark mode support implemented
- Responsive styling for mobile and desktop

---

#### Task Group 5: Filter Support Components (FilterChips, SearchBar)
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 4

- [x] 5.0 Complete filter support components
  - [x] 5.1 Write 2-8 focused tests for FilterChips and SearchBar
    - Test FilterChips renders badges for active filters
    - Test clicking X on chip calls onRemoveFilter
    - Test FilterChips displays nothing when no filters active
    - Test SearchBar form submission triggers onSearch
    - Test SearchBar displays result count correctly
    - Skip: Testing all filter type formatting, edge cases
  - [x] 5.2 Create FilterChips component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/FilterChips.tsx`
    - Mark as client component with 'use client'
    - Props interface:
      ```typescript
      interface FilterChipsProps {
        filters: {
          types: string[];
          tags: string[];
          author: { id: string; name: string } | null;
          dateFrom: string | null;
          dateTo: string | null;
        };
        onRemoveFilter: (filterKey: string, value?: any) => void;
      }
      ```
    - Import Badge, Button from shadcn/ui
    - Import X icon from lucide-react
    - Render Badge for each active filter:
      - Type filters: One badge per type (e.g., "Type: Presentation")
      - Tag filters: One badge per tag (e.g., "Tag: React")
      - Author filter: One badge (e.g., "Author: John Doe")
      - Date range: One badge (e.g., "Date: Jan 1, 2024 - Dec 31, 2024")
    - Each badge includes:
      - Filter label and value
      - X button to remove filter
      - On X click: call `onRemoveFilter(filterKey, value)`
    - Format dates using Intl.DateTimeFormat (short format)
    - Use Badge variant="secondary" for filter chips
    - Styling:
      - Wrap badges in flex flex-wrap gap-2
      - Add hover effect on badges
      - Follow Tailwind multi-line formatting
      - Implement dark mode support
    - Return null if no filters are active (empty state)
  - [x] 5.3 Create SearchBar component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/SearchBar.tsx`
    - Mark as client component with 'use client'
    - Props interface:
      ```typescript
      interface SearchBarProps {
        value: string;
        onChange: (value: string) => void;
        onSearch: () => void;
        resultCount?: number;
        isSearchActive?: boolean;
      }
      ```
    - Import Input, Button from shadcn/ui
    - Import Search icon from lucide-react
    - Render form with:
      - Input field with search icon (left side)
      - Placeholder: "Search content..."
      - Value controlled by props.value
      - onChange: call props.onChange
      - Search button (right side)
      - On form submit: call props.onSearch
    - Display result count below search bar when isSearchActive:
      - Format: "Showing X results" or "Showing X results for 'keyword'"
      - Only show if resultCount is provided
    - Styling:
      - Form uses flex layout with input and button
      - Input has pr-10 for icon spacing
      - Search icon positioned absolute left-3
      - Button has ml-2 spacing from input
      - Follow Tailwind multi-line formatting
      - Implement dark mode support
    - Accessibility:
      - Add aria-label="Search content" to input
      - Add aria-label="Search" to button
      - Use proper form semantics
  - [x] 5.4 Ensure filter support components tests pass
    - Run ONLY the 2-8 tests written in 5.1
    - Verify FilterChips and SearchBar render and interact correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 5.1 pass
- FilterChips renders correct badges for all filter types
- Each badge has functional X button that removes filter
- FilterChips returns null when no filters active
- SearchBar form submits and triggers search
- SearchBar displays result count when search is active
- Both components match existing design patterns
- Proper ARIA labels for accessibility
- Dark mode support implemented
- Responsive styling

---

### Display Components

#### Task Group 6: Content Display Components (ContentGrid, LoadMoreButton)
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 5

- [x] 6.0 Complete content display components
  - [x] 6.1 Write 2-8 focused tests for ContentGrid and LoadMoreButton
    - Test ContentGrid renders ContentCard for each item
    - Test ContentGrid shows skeleton loaders when loading
    - Test ContentGrid shows EmptyState when no content
    - Test LoadMoreButton triggers onClick callback
    - Test LoadMoreButton shows loading spinner when loading
    - Test LoadMoreButton disabled when hasMore is false
    - Skip: Testing responsive grid classes, all empty states, edge cases
  - [x] 6.2 Create ContentGrid component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ContentGrid.tsx`
    - Can be client or server component (no 'use client' needed initially)
    - Props interface:
      ```typescript
      interface ContentGridProps {
        content: IContent[];
        loading?: boolean;
        emptyStateConfig?: {
          title: string;
          description: string;
          actionLabel?: string;
          actionHref?: string;
          onAction?: () => void;
        };
      }
      ```
    - Import ContentCard from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ContentCard.tsx`
    - Import EmptyState from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/EmptyState.tsx`
    - Create ContentCardSkeleton component (inline or separate):
      - Match ContentCard layout
      - Use gray rectangles with animate-pulse
      - Same card structure as ContentCard
    - Rendering logic:
      - If loading: Show 12 ContentCardSkeleton components in grid
      - If not loading and content.length === 0: Show EmptyState
      - If content.length > 0: Show grid of ContentCard components
    - Grid styling:
      - Use responsive grid classes: `grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3`
      - Follow grid pattern from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/page.tsx` lines 68-70
      - Implement dark mode support
  - [x] 6.3 Create LoadMoreButton component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/LoadMoreButton.tsx`
    - Mark as client component with 'use client'
    - Props interface:
      ```typescript
      interface LoadMoreButtonProps {
        onClick: () => void;
        loading: boolean;
        currentCount: number;
        totalCount: number;
        hasMore: boolean;
      }
      ```
    - Import Button from shadcn/ui
    - Import Loader2 icon from lucide-react
    - Display result counter above button:
      - Format: "Showing X of Y results"
      - Use text-sm text-muted-foreground
      - Center aligned
    - Render Button:
      - Text: "Load More" or "Loading..." when loading
      - Show Loader2 icon with animate-spin when loading
      - Disabled when: loading === true OR hasMore === false
      - On click: call props.onClick
      - Use Button variant="outline" size="lg"
    - When all loaded (hasMore === false):
      - Show "No more results" message instead of button
      - Use text-sm text-muted-foreground
    - Styling:
      - Wrapper div with flex flex-col items-center gap-2
      - Follow Tailwind multi-line formatting
      - Implement dark mode support
    - Accessibility:
      - Add aria-label="Load more content" to button
      - Add aria-busy={loading} to button
      - Disable button with proper disabled state styling
  - [x] 6.4 Ensure display components tests pass
    - Run ONLY the 2-8 tests written in 6.1
    - Verify ContentGrid and LoadMoreButton render correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 6.1 pass
- ContentGrid renders ContentCard components in responsive grid
- Skeleton loaders show during loading state (12 skeletons)
- EmptyState shows when no content and not loading
- LoadMoreButton shows result counter with correct counts
- Load More button triggers onClick and shows loading state
- Button disabled when loading or no more results
- Both components match existing design patterns
- Proper ARIA labels for accessibility
- Dark mode support implemented
- Responsive grid layout (1 col mobile, 2 col tablet, 3 col desktop)

---

### Page Integration

#### Task Group 7: Explore Page with URL State Management
**Assigned implementer:** ui-designer
**Dependencies:** Task Groups 4, 5, 6

- [x] 7.0 Complete explore page with filter integration
  - [x] 7.1 Write 2-8 focused tests for explore page
    - Test page renders ExploreFilters and ContentGrid
    - Test initial content load displays correctly
    - Test URL params are parsed on page load
    - Test filter change updates URL and triggers API call
    - Test search submission updates URL and content
    - Test Load More appends content to existing list
    - Skip: Testing all filter combinations, mobile drawer, edge cases
  - [x] 7.2 Create explore page
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/explore/page.tsx`
    - Keep as Server Component for SEO
    - Add metadata export:
      ```typescript
      export const metadata: Metadata = {
        title: 'Explore FrontHub Content',
        description: 'Browse, search, and filter presentations, PDFs, and resources',
        openGraph: {
          title: 'Explore FrontHub Content',
          description: 'Browse, search, and filter presentations, PDFs, and resources',
          type: 'website',
        },
      };
      ```
    - Require authentication using getCurrentUser
    - If not authenticated, redirect to sign-in or show AuthPrompt
    - Parse URL searchParams to get initial filter state
    - Fetch initial content on server with filters from URL
    - Pass initial data to client component wrapper
  - [x] 7.3 Create ExplorePageClient wrapper component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ExplorePageClient.tsx`
    - Mark as client component with 'use client'
    - Props: initialContent, initialFilters, initialPagination
    - State management:
      - const [content, setContent] = useState(initialContent)
      - const [filters, setFilters] = useState(initialFilters)
      - const [pagination, setPagination] = useState(initialPagination)
      - const [loading, setLoading] = useState(false)
      - const [search, setSearch] = useState(initialFilters.search || '')
    - Use Next.js useSearchParams and useRouter from 'next/navigation'
    - URL state management:
      - Function: updateFiltersAndUrl(newFilters) - Updates state and URL
      - Use router.push with new query params
      - Parse URL params on mount using parseExploreFilters utility
      - Build URL using buildExploreUrl utility
    - Filter handlers:
      - handleFilterChange(filterKey, value) - Updates specific filter
      - handleRemoveFilter(filterKey, value) - Removes filter or filter value
      - handleClearFilters() - Resets all filters
      - handleSearch() - Triggers search with current search value
      - handleSortChange(sort) - Updates sort parameter
      - handleLoadMore() - Loads next page of results
    - API integration:
      - Fetch content from GET /api/content/explore when filters change
      - Use URLSearchParams to build query string
      - Show loading state during fetch
      - Append results for Load More (don't replace)
      - Update pagination state with response
    - Layout structure:
      - Desktop (lg+):
        - Two-column grid: `grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6`
        - Left: ExploreFilters (always visible)
        - Right: SearchBar, sort dropdown, FilterChips, ContentGrid, LoadMoreButton
      - Mobile/Tablet (< lg):
        - Single column
        - Filters button that opens Sheet (bottom drawer)
        - Sheet contains ExploreFilters component
        - Badge on filters button showing active filter count
        - SearchBar, sort dropdown, FilterChips, ContentGrid, LoadMoreButton
    - Sort dropdown:
      - Use shadcn/ui DropdownMenu or Select component
      - Options: Newest First, Most Viewed, Most Liked, Most Downloaded
      - Position in header next to search bar
      - On change: call handleSortChange
    - Mobile filter drawer:
      - Use Sheet component (bottom drawer)
      - Trigger button: "Filters" with active count badge
      - Contains ExploreFilters component with isMobile={true}
      - Close button in sheet header
      - Filters apply immediately (no separate Apply button)
    - Empty state configuration:
      - When no results: Show EmptyState with "Clear filters" action
      - Title: "No content found"
      - Description: "Try adjusting your filters or search terms"
      - Action: "Clear Filters" button that calls handleClearFilters
  - [x] 7.4 Ensure explore page tests pass
    - Run ONLY the 2-8 tests written in 7.1
    - Verify page layout, URL state, and filter integration work
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 7.1 pass
- Explore page requires authentication
- Initial content loads from server with URL filters applied
- Desktop layout shows sidebar filters and content grid (300px sidebar, remaining space for content)
- Mobile layout shows filters button with Sheet drawer
- Filter changes update URL query parameters immediately
- URL changes trigger API call to fetch filtered content
- Search submission updates URL and fetches results
- Sort dropdown changes content order
- FilterChips display active filters with remove buttons
- Load More button appends next page to existing content
- EmptyState shows when no results with clear filters action
- Loading states provide feedback during fetches
- Page is fully responsive (mobile, tablet, desktop)
- SEO metadata properly set
- All interactions maintain accessibility standards

---

### Testing & Quality Assurance

#### Task Group 8: Integration Testing and Gap Analysis
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-7

- [x] 8.0 Review existing tests and fill critical gaps only
  - [x] 8.1 Review tests from Task Groups 1-7
    - Review the 2-8 tests written by api-engineer for explore endpoint (Task 2.1)
    - Review the 2-8 tests written by api-engineer for authors endpoint (Task 3.1)
    - Review the 2-8 tests written by ui-designer for ExploreFilters (Task 4.1)
    - Review the 2-8 tests written by ui-designer for FilterChips and SearchBar (Task 5.1)
    - Review the 2-8 tests written by ui-designer for ContentGrid and LoadMoreButton (Task 6.1)
    - Review the 2-8 tests written by ui-designer for explore page (Task 7.1)
    - Total existing tests: approximately 12-48 tests
  - [x] 8.2 Analyze test coverage gaps for THIS feature only
    - Identify critical user workflows lacking test coverage:
      - End-to-end flow: Browse page -> Apply filters -> See filtered results
      - End-to-end flow: Search keyword -> See search results with count
      - End-to-end flow: Apply multiple filters -> See combined results
      - End-to-end flow: Click filter chip X -> Filter removed -> Results updated
      - End-to-end flow: Load More -> See next page appended
      - End-to-end flow: Share filtered URL -> Open in new tab -> Filters restored
      - Integration: Filter change -> URL update -> API call -> Content update
      - Integration: Sort change -> Content reorder
      - Integration: Tag OR logic -> Matches ANY selected tag
      - Mobile: Open filter drawer -> Apply filters -> Close drawer -> See results
    - Focus ONLY on gaps related to this spec's feature requirements
    - Do NOT assess entire application test coverage
    - Prioritize end-to-end workflows over unit test gaps
    - Do NOT test: edge cases, performance, accessibility unless business-critical
  - [x] 8.3 Write up to 10 additional strategic tests maximum
    - Add maximum of 10 new integration/E2E tests to fill identified critical gaps
    - Focus on integration points between components and APIs
    - Test critical user workflows end-to-end
    - Examples of strategic tests to consider:
      - Full browse and filter workflow from page load to filtered results
      - Search and filter combination workflow
      - URL state persistence and restoration workflow
      - Pagination workflow with Load More
      - Filter removal and clear all filters workflow
      - Mobile filter drawer interaction workflow
      - Sort change workflow
      - Tag OR logic verification (selecting multiple tags returns content with ANY tag)
      - Multiple filters applied together
      - Share URL with filters workflow
    - Use React Testing Library best practices from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/testing/test-writing.md`
    - Use MSW for API mocking where appropriate
    - Test from user perspective using accessible queries
    - Do NOT write comprehensive coverage for all scenarios
    - Skip: edge cases, performance tests, accessibility tests unless business-critical
  - [x] 8.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's feature (tests from 2.1, 3.1, 4.1, 5.1, 6.1, 7.1, and 8.3)
    - Expected total: approximately 22-58 tests maximum
    - Do NOT run the entire application test suite
    - Verify critical workflows pass
    - Document any test failures and work with implementers to fix

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 22-58 tests total)
- Critical user workflows for this feature are covered:
  - Browse and filter content by type, tags, author, date range
  - Search content by keyword
  - Apply multiple filters together
  - Remove filters via chips
  - Clear all filters
  - Sort content by different criteria
  - Load more results with pagination
  - URL state persistence and sharing
  - Mobile filter drawer interaction
  - Tag OR logic works correctly (ANY tag match)
- No more than 10 additional tests added by testing-engineer
- Testing focused exclusively on this spec's feature requirements
- All tests follow React Testing Library and Jest best practices
- Tests are maintainable and well-documented
- API endpoints properly tested with authentication, validation, filtering

---

### Final Verification

#### Task Group 9: Build Verification and Documentation
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 8

- [ ] 9.0 Complete final verification and documentation
  - [ ] 9.1 Run production build verification
    - Run: `pnpm build`
    - Verify no TypeScript errors
    - Verify no build warnings related to new feature
    - Verify bundle size is reasonable (check for large dependencies)
    - Test production build locally: `pnpm start`
  - [ ] 9.2 Verify responsive design on multiple breakpoints
    - Test mobile view (< 640px):
      - Filters accessible via drawer
      - Single column content grid
      - Search bar and sort dropdown usable
      - Filter chips wrap properly
    - Test tablet view (640px - 1024px):
      - Filters in drawer
      - Two column content grid
      - Layout looks balanced
    - Test desktop view (1024px+):
      - Filters in left sidebar (300px)
      - Three column content grid
      - All elements properly spaced
    - Use browser dev tools or actual devices
  - [ ] 9.3 Verify accessibility compliance
    - Test keyboard navigation:
      - Tab through all interactive elements
      - Enter/Space to activate buttons and checkboxes
      - Escape to close drawers and popovers
      - Arrow keys in dropdowns and date picker
    - Test with screen reader (VoiceOver or NVDA):
      - All filters have proper labels
      - Form inputs are announced correctly
      - Filter chips are announced with remove button
      - Loading states are announced
    - Verify ARIA attributes:
      - aria-label on all icon buttons
      - aria-expanded on dropdowns and popovers
      - aria-busy on loading states
      - Proper label associations with htmlFor
    - Check color contrast meets WCAG 2.1 Level AA
  - [ ] 9.4 Manual end-to-end testing
    - Test complete user journey:
      1. Navigate to /explore page
      2. Browse initial content (newest first)
      3. Search for keyword, verify results and count
      4. Apply content type filter, verify results
      5. Add tag filter, verify OR logic (ANY tag match)
      6. Select author, verify filtering
      7. Set date range, verify filtering
      8. Combine multiple filters, verify results
      9. Click filter chip X to remove, verify update
      10. Change sort order, verify reordering
      11. Click Load More, verify pagination
      12. Copy URL, open in new tab, verify filters restored
      13. Click Clear All Filters, verify reset
      14. Test mobile drawer on small screen
    - Document any issues found
  - [ ] 9.5 Create feature documentation (optional, if time permits)
    - Document new API endpoints in existing API docs:
      - GET /api/content/explore (parameters, response format)
      - GET /api/content/authors (parameters, response format)
    - Document new components:
      - ExploreFilters (props, usage)
      - FilterChips (props, usage)
      - SearchBar (props, usage)
      - ContentGrid (props, usage)
      - LoadMoreButton (props, usage)
    - Document URL query parameter structure for sharing
    - Add notes about filter OR logic for tags

**Acceptance Criteria:**
- Production build completes without errors
- Application runs correctly in production mode
- Responsive design verified on mobile, tablet, and desktop breakpoints
- Filter drawer works on mobile/tablet
- Content grid shows 1, 2, or 3 columns based on screen size
- Keyboard navigation works for all interactive elements
- Screen reader accessibility verified
- All ARIA attributes properly implemented
- Color contrast meets WCAG 2.1 Level AA
- Complete user journey tested successfully
- Tag OR logic verified (matches ANY selected tag, not ALL)
- URL state persistence and sharing works
- Load More pagination works correctly
- Filter combinations work together
- Sort options reorder content correctly
- Documentation created (if time permits)
- Feature ready for production deployment

---

## Execution Order

Recommended implementation sequence:

1. **Dependencies & Setup** (Start here)
   - Task Group 1: shadcn/ui Installation and Utilities (ui-designer)

2. **API Layer** (Sequential after setup)
   - Task Group 2: Explore Content API Endpoint (api-engineer)
   - Task Group 3: Authors List API Endpoint (api-engineer)

3. **Filter Components** (Sequential after API)
   - Task Group 4: ExploreFilters Component (ui-designer)
   - Task Group 5: Filter Support Components (ui-designer)

4. **Display Components** (After filter components)
   - Task Group 6: Content Display Components (ui-designer)

5. **Page Integration** (After all components ready)
   - Task Group 7: Explore Page Integration (ui-designer)

6. **Testing & QA** (After implementation complete)
   - Task Group 8: Integration Testing and Gap Analysis (testing-engineer)

7. **Final Verification** (After all tests pass)
   - Task Group 9: Build Verification and Documentation (ui-designer)

---

## Dependencies Summary

```
Task Group 1 (Setup) -> Task Group 2 (Explore API) -> Task Group 4 (ExploreFilters) -┐
                        Task Group 3 (Authors API) ->                                  │
                                                                                        ├-> Task Group 7 (Page) -> Task Group 8 (Testing) -> Task Group 9 (Verification)
                                                    Task Group 5 (FilterChips/SearchBar) -┤
                                                    Task Group 6 (ContentGrid/LoadMore) -┘
```

---

## Notes

- **URL State Management**: All filter state must be synced to URL query parameters for shareable filtered views. Use parseExploreFilters and buildExploreUrl utilities consistently.
- **Tag OR Logic**: Tag filtering uses OR logic (matches ANY selected tag, not ALL). This is implemented in MongoDB query with `{ tags: { $in: selectedTags } }`.
- **Pagination Strategy**: Use "Load More" button that appends results, not infinite scroll. Track current page, total, and hasMore in state.
- **Mobile Filter UX**: Filters open in bottom Sheet drawer on mobile/tablet. Filters apply immediately without separate Apply button for better UX.
- **Authentication**: All API endpoints and explore page require authentication. Use getServerSession pattern from existing endpoints.
- **Search Implementation**: Search uses MongoDB text index on title and description. Search is triggered by button click, not real-time typing.
- **Sort Options**: Support 4 sort options - Newest (default), Most Viewed, Most Liked, Most Downloaded. Each maps to different field sort.
- **Responsive Grid**: Content grid uses 1 column (mobile), 2 columns (tablet), 3 columns (desktop) following existing patterns.
- **Reuse Existing Components**: Leverage ContentCard and EmptyState components. Follow their patterns for consistency.
- **shadcn/ui Components**: Install calendar, sheet, checkbox, popover. Verify other components (card, badge, button, input, label, dropdown-menu) already exist.
- **Error Handling**: Follow existing error handling patterns from API endpoints. Return consistent error responses with success boolean, error messages.
- **Loading States**: Implement skeleton loaders during initial load, loading spinners for button actions, and loading text for search results.
- **Accessibility**: All interactions must be keyboard accessible and screen reader friendly. Use proper ARIA labels and semantic HTML.
- **Dark Mode**: All components must support dark mode using Tailwind dark: prefix following existing patterns.
- **Testing Philosophy**: Write minimal focused tests (2-8 per task group) during development. Comprehensive testing in Task Group 8 adds maximum 10 strategic tests.
- **File Paths**: All file paths are absolute from project root `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/`
- **TypeScript**: All components and utilities must be properly typed with TypeScript interfaces/types.
- **Code Formatting**: Follow Tailwind multi-line formatting standards, use proper spacing utilities, maintain consistency with existing code.

---

## Success Criteria

- All 9 task groups completed successfully
- Approximately 22-58 feature-specific tests passing
- Users can browse all published content in responsive grid
- Search by keyword returns relevant results with result count
- All filter types work individually and in combination
- Tag filter uses OR logic (matches ANY selected tag)
- Active filters displayed as dismissible chips
- Sort options correctly reorder content
- Load More pagination loads additional content with progress indicator
- All filter state synced to URL for sharing and bookmarking
- Mobile filter drawer provides comfortable filtering on small screens
- Loading states provide clear feedback
- Empty state with clear filters CTA when no results
- Page loads under 2 seconds, filter/search responses under 1 second
- Keyboard navigation and screen reader accessibility (WCAG 2.1 Level AA)
- Authentication required and enforced
- Production build succeeds without errors
- No console errors or warnings during normal operation
- Code follows all project standards and conventions
