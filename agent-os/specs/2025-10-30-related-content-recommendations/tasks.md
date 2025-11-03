# Task Breakdown: Related Content & Recommendations

## Overview
Total Tasks: 4 task groups
Assigned roles: database-engineer, api-engineer, ui-designer, testing-engineer

## Task List

### Database Layer

#### Task Group 1: Database Indexes and Optimization
**Assigned implementer:** database-engineer
**Dependencies:** None

- [x] 1.0 Complete database index optimization
  - [x] 1.1 Write 2-8 focused tests for index performance
    - Limit to 2-8 highly focused tests maximum
    - Test only critical query patterns (e.g., tag-based lookup, author lookup, engagement sorting)
    - Verify index usage with MongoDB explain plans
    - Skip exhaustive coverage of all query combinations
  - [x] 1.2 Create compound index for recommendation queries
    - Index definition: `{ tags: 1, author: 1, viewCount: -1, likeCount: -1 }`
    - Optimize for tag-based filtering and engagement sorting
    - Document index purpose and query patterns it supports
    - Reference pattern from existing indexes in Content model
  - [x] 1.3 Verify existing indexes remain functional
    - Confirm existing indexes: `{ title: 'text' }`, `{ description: 'text' }`, `{ tags: 1 }`, `{ author: 1 }`, `{ submittedAt: -1 }`
    - Ensure no conflicts with new compound index
  - [x] 1.4 Test query performance with new index
    - Run explain plans for related content queries
    - Run explain plans for author content queries
    - Verify index is being used (not doing collection scans)
    - Document expected query execution time (target: < 200ms)
  - [x] 1.5 Ensure database layer tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify indexes created successfully
    - Confirm query performance meets targets
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- Compound index created successfully on Content collection
- Query explain plans show index usage (no COLLSCAN)
- Related content queries execute in < 200ms for typical datasets
- No conflicts with existing indexes

### API Layer

#### Task Group 2: Recommendation API Endpoints
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1

- [x] 2.0 Complete recommendation API endpoints
  - [x] 2.1 Write 2-8 focused tests for API endpoints
    - Limit to 2-8 highly focused tests maximum
    - Test only critical scenarios (e.g., related content with shared tags, same-author prioritization, author content sorting)
    - Verify algorithm ranking logic with known test data
    - Skip exhaustive testing of all edge cases and error scenarios
  - [x] 2.2 Create GET /api/content/[id]/related endpoint
    - Implement three-tier ranking algorithm:
      1. Primary: Shared tag count (descending)
      2. Secondary: Same author bonus (within same tag count groups)
      3. Tertiary: Engagement score = (viewCount * 1) + (likeCount * 3)
      4. Tie-breaker: _id ascending for stable sort
    - Exclude current content from results
    - Require minimum 1 shared tag for recommendations
    - Implement fallback: latest 6 items of same content type when no shared tags
    - Limit results to 6 items
    - Populate author details (firstName, lastName)
    - Follow pattern from: `/src/app/api/content/explore/route.ts`
  - [x] 2.3 Implement MongoDB aggregation pipeline for related content
    - Use `$match` to exclude current content and filter by shared tags
    - Use `$addFields` to calculate sharedTagCount, isSameAuthor, engagementScore
    - Use `$sort` by sharedTagCount desc, isSameAuthor desc, engagementScore desc, _id asc
    - Use `$limit` to 6 items
    - Use `$lookup` to populate author details
    - Reference MongoDB aggregation patterns from existing API routes
  - [x] 2.4 Create GET /api/content/author/[authorId] endpoint
    - Accept optional query param: `currentContentId` for context-aware sorting
    - If `currentContentId` provided: Sort by shared tags with that content, then recency
    - If no `currentContentId`: Sort by recency only (submittedAt desc)
    - Limit results to 6 items
    - Populate author details
    - Include all author's content (no exclusions)
  - [x] 2.5 Implement context-aware sorting for author content
    - When currentContentId provided: Calculate shared tag count, sort by that + recency
    - When no currentContentId: Simple recency sort (submittedAt desc, _id asc)
    - Use aggregation pipeline for consistency
  - [x] 2.6 Add request validation with Zod
    - Validate contentId and authorId as valid MongoDB ObjectId format
    - Validate currentContentId query param if present
    - Return 400 Bad Request for invalid IDs
    - Follow validation pattern from: existing API routes
  - [x] 2.7 Implement authentication checks
    - Require NextAuth session for both endpoints
    - Return 401 Unauthorized if no session
    - Use `getServerSession` pattern from existing protected routes
  - [x] 2.8 Add error handling
    - 401 Unauthorized: No valid session
    - 404 Not Found: Content or author doesn't exist
    - 400 Bad Request: Invalid ID format
    - 500 Internal Server Error: Database errors
    - Follow error handling pattern from: `/agent-os/standards/backend/api.md`
  - [x] 2.9 Format API responses consistently
    - Success response: `{ success: true, data: { related: [...], count: N } }`
    - Error response: `{ success: false, error: "message" }`
    - Include only necessary fields for ContentCard display
    - Follow response format from: existing API routes
  - [x] 2.10 Ensure API layer tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify algorithm ranking is correct with test data
    - Verify context-aware sorting works correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- GET /api/content/[id]/related returns correctly ranked recommendations
- Three-tier ranking algorithm (tags, author, engagement) works correctly
- Fallback to same content type works when no shared tags
- GET /api/content/author/[authorId] returns author's content with proper sorting
- Context-aware sorting works with and without currentContentId
- Zod validation catches invalid ObjectId formats
- Authentication required and enforced
- Error responses follow standard format
- API responses include only necessary fields

### Frontend Components

#### Task Group 3: Recommendation UI Components
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 2

- [x] 3.0 Complete recommendation UI components
  - [x] 3.1 Write 2-8 focused tests for UI components
    - Limit to 2-8 highly focused tests maximum
    - Test only critical component behaviors (e.g., grid rendering, responsive display, empty states)
    - Verify integration with ContentCard component
    - Skip exhaustive testing of all component states and interactions
  - [x] 3.2 Create RelatedContentSection component
    - Location: `/src/components/RelatedContentSection.tsx`
    - Type: Client component with loading states
    - Props: `contentId: string`
    - Fetch data from `/api/content/[id]/related`
    - Render responsive grid of ContentCard components
    - Show loading skeleton during fetch
    - Show EmptyState when no recommendations
    - Reuse ContentCard component from: `/src/components/ContentCard.tsx`
  - [x] 3.3 Create MoreFromAuthorSection component
    - Location: `/src/components/MoreFromAuthorSection.tsx`
    - Type: Client component with loading states
    - Props: `authorId: string, currentContentId?: string, title?: string`
    - Fetch data from `/api/content/author/[authorId]`
    - Pass currentContentId query param for context-aware sorting
    - Render responsive grid of ContentCard components
    - Handle empty state when author has no other content
    - Reuse ContentCard component from: `/src/components/ContentCard.tsx`
  - [x] 3.4 Implement responsive grid layout
    - Desktop (>= 1024px): 3-column grid, display 6 items
    - Mobile (< 1024px): 2-column grid, display 4 items
    - Use Tailwind classes: `grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3`
    - Match layout pattern from: `/src/app/explore/page.tsx`
    - Use `.slice(0, isDesktop ? 6 : 4)` to limit items responsively
  - [x] 3.5 Add section layout and styling
    - Section wrapper with proper spacing: `mt-8 sm:mt-10 lg:mt-12`
    - Heading with responsive sizing: `text-xl font-semibold mb-4 sm:text-2xl sm:mb-6`
    - "Related Content" heading for related section
    - "More from this Author" or custom title for author section
    - Follow design pattern from: existing Explore page sections
  - [x] 3.6 Implement loading states
    - Show loading skeleton during data fetch
    - Prevent layout shift with proper skeleton sizing
    - Match ContentCard dimensions
    - Use Tailwind animate-pulse pattern
  - [x] 3.7 Implement empty states
    - Use EmptyState component from: `/src/components/EmptyState.tsx`
    - Message for related content: "No related content found"
    - Message for author content: "No other content from this author"
    - Graceful handling when API returns empty results
  - [x] 3.8 Update ContentDetailPage to include new sections
    - File: `/src/app/content/[id]/page.tsx`
    - Add RelatedContentSection below comment section
    - Add MoreFromAuthorSection below related content section
    - Pass contentId and authorId props from page data
    - Maintain existing responsive layout patterns
  - [x] 3.9 Ensure UI component tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify responsive grid renders correctly
    - Verify ContentCard integration works
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- RelatedContentSection renders related content grid correctly
- MoreFromAuthorSection renders author content grid correctly
- Responsive grid displays 6 items on desktop, 4 on mobile
- Loading states prevent layout shift
- Empty states display appropriate messages
- Both sections integrated into content detail page
- Visual consistency with existing ContentCard design
- Tailwind responsive classes applied correctly

### Testing

#### Task Group 4: Test Review & Gap Analysis
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-3 (ALL COMPLETED)

- [x] 4.0 Review existing tests and fill critical gaps only
  - [x] 4.1 Review tests from Task Groups 1-3
    - Review the 2-8 tests written by database-engineer (Task 1.1)
    - Review the 2-8 tests written by api-engineer (Task 2.1)
    - Review the 2-8 tests written by ui-designer (Task 3.1)
    - Total existing tests: approximately 6-24 tests
  - [x] 4.2 Analyze test coverage gaps for THIS feature only
    - Identify critical workflows that lack test coverage:
      - End-to-end flow: View content -> See related content -> Click to view
      - End-to-end flow: View content -> See more from author -> Click to view
      - Algorithm edge cases: Content with no tags (fallback behavior)
      - Algorithm edge cases: Author with single content item
      - Integration: Related content appearing correctly on detail page
      - Integration: More from author appearing correctly on detail page
    - Focus ONLY on gaps related to this spec's recommendation feature
    - Do NOT assess entire application test coverage
    - Prioritize end-to-end workflows over unit test gaps
  - [x] 4.3 Write up to 10 additional strategic tests maximum
    - Add maximum of 10 new tests to fill identified critical gaps
    - Focus on integration points and end-to-end workflows:
      - Test recommendation algorithm with various tag combinations (e.g., 0 shared tags, 1 shared tag, 3 shared tags)
      - Test same-author prioritization within tag count groups
      - Test engagement score calculation and sorting
      - Test fallback to same content type when no shared tags
      - Test author content sorting with and without currentContentId
      - Test responsive display limits (6 desktop, 4 mobile)
      - Test empty states for both sections
    - Do NOT write comprehensive coverage for all scenarios
    - Skip edge cases, performance tests, and accessibility tests unless business-critical
  - [x] 4.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's recommendation feature (tests from 1.1, 2.1, 3.1, and 4.3)
    - Expected total: approximately 16-34 tests maximum
    - Do NOT run the entire application test suite
    - Verify critical workflows pass:
      - Related content algorithm works correctly
      - Author content sorting works correctly
      - Both sections render correctly on detail page
      - Responsive display limits are respected
      - Empty and loading states work correctly

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 16-34 tests total)
- Critical user workflows for recommendations are covered:
  - Viewing related content on detail page
  - Viewing more from author on detail page
  - Clicking from related content to another content item
  - Fallback behavior when no shared tags
- No more than 10 additional tests added by testing-engineer
- Testing focused exclusively on this spec's recommendation feature requirements
- Algorithm ranking verified with known test data
- Responsive display limits verified (6 desktop, 4 mobile)

## Execution Order

Recommended implementation sequence:
1. Database Layer (Task Group 1) - Create compound index for optimization
2. API Layer (Task Group 2) - Implement recommendation algorithms and endpoints
3. Frontend Components (Task Group 3) - Create UI components and integrate into detail page
4. Test Review & Gap Analysis (Task Group 4) - Fill critical test coverage gaps

## Technical Notes

### Database Index Strategy
- Compound index on Content collection: `{ tags: 1, author: 1, viewCount: -1, likeCount: -1 }`
- Supports tag-based filtering, author filtering, and engagement sorting in single index
- Keep existing indexes intact for other query patterns

### Algorithm Implementation Details

**Related Content Algorithm (Three-Tier Ranking):**
1. Primary: Shared tag count (most common tags ranked highest)
2. Secondary: Same author bonus (within groups of same tag count, same-author items first)
3. Tertiary: Engagement score = (viewCount * 1) + (likeCount * 3)
4. Tie-breaker: _id ascending (stable sort)
5. Fallback: If no shared tags, return latest 6 items of same content type

**More from Author Algorithm (Context-Aware):**
- Content Detail Page Context: Sort by shared tags with current content, then recency
- Profile Page Context: Sort by recency only (submittedAt desc)
- Both contexts: Limit to 6 items for API response

### Responsive Display
- Desktop (>= 1024px): 6 items in 3-column grid
- Mobile (< 1024px): 4 items in 2-column grid
- Use Tailwind breakpoint classes: `grid-cols-2 lg:grid-cols-3`
- Slice results in frontend based on viewport: `.slice(0, isDesktop ? 6 : 4)`

### Component Reusability
- ContentCard component: Reuse from `/src/components/ContentCard.tsx`
- EmptyState component: Reuse from `/src/components/EmptyState.tsx`
- Grid layout patterns: Reference from `/src/app/explore/page.tsx`
- API query patterns: Reference from `/src/app/api/content/explore/route.ts`

### MongoDB Aggregation Pipeline Pattern
```javascript
// Related Content Pipeline Example
[
  { $match: { _id: { $ne: currentContentId }, tags: { $in: currentTags } } },
  { $addFields: {
      sharedTagCount: { $size: { $setIntersection: ['$tags', currentTags] } },
      isSameAuthor: { $eq: ['$author', currentAuthorId] },
      engagementScore: { $add: [
        { $multiply: ['$viewCount', 1] },
        { $multiply: ['$likeCount', 3] }
      ]}
  }},
  { $sort: { sharedTagCount: -1, isSameAuthor: -1, engagementScore: -1, _id: 1 } },
  { $limit: 6 },
  { $lookup: { from: 'users', localField: 'author', foreignField: '_id', as: 'author' } }
]
```

### Performance Targets
- Related content query execution: < 200ms for typical datasets
- Index usage verified via MongoDB explain plans (no COLLSCAN)
- Page load time increase: < 100ms with addition of recommendation sections
- No N+1 query problems (use aggregation pipeline with $lookup)

### Standards Compliance
- Follow API standards from: `/agent-os/standards/backend/api.md`
- Follow model standards from: `/agent-os/standards/backend/models.md`
- Follow component standards from: `/agent-os/standards/frontend/components.md`
- Follow responsive design standards from: `/agent-os/standards/frontend/responsive.md`
- Follow testing standards from: `/agent-os/standards/testing/test-writing.md`
- Use Zod for validation following: `/agent-os/standards/global/validation.md`
- Follow error handling patterns from: `/agent-os/standards/global/error-handling.md`
