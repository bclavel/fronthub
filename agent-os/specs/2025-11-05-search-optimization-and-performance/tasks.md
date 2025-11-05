# Task Breakdown: Search Optimization & Performance

## Overview
Total Tasks: 4 task groups
Assigned roles: database-engineer, api-engineer, ui-designer, testing-engineer

## Task List

### Database Layer

#### Task Group 1: MongoDB Text Index Optimization
**Assigned implementer:** database-engineer
**Dependencies:** None

- [x] 1.0 Complete database text index optimization
  - [x] 1.1 Write 2-8 focused tests for text index functionality
    - Test text search across title field returns correct results
    - Test text search across description field returns correct results
    - Test text search across tags field returns correct results
    - Test compound search across multiple fields ranks results appropriately
    - Verify search returns empty array when no matches found
    - Skip exhaustive edge case testing
  - [x] 1.2 Update Content model text indexes
    - File: `/src/lib/models/Content.ts`
    - Remove separate text indexes (lines 255-256):
      - `ContentSchema.index({ title: 'text' });`
      - `ContentSchema.index({ description: 'text' });`
    - Replace with single compound text index:
      - `ContentSchema.index({ title: 'text', description: 'text', tags: 'text' });`
    - Add comment explaining index purpose and supported query patterns
  - [x] 1.3 Create database migration script (if needed)
    - Drop existing separate text indexes in development/staging
    - Create new compound text index
    - Verify index creation with MongoDB explain plan
    - Document migration steps for production deployment
  - [x] 1.4 Ensure database layer tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify text search works across all three fields
    - Verify no regression in existing search functionality
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- Single compound text index exists on title, description, and tags fields
- Existing `$text` search queries continue to work without modification
- MongoDB explain plan confirms index usage for text searches

### API Layer

#### Task Group 2: Search Result Highlighting with Text Scores
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1

- [x] 2.0 Complete API search enhancement
  - [x] 2.1 Write 2-8 focused tests for search API with text scores
    - Test explore API with search parameter returns textScore in results
    - Test search results are sorted by relevance score when search is active
    - Test search without search parameter works as before (no score field)
    - Test textScore values are positive numbers for matching results
    - Test combined filters (search + tags + type) work correctly
    - Skip exhaustive validation and edge case testing
  - [x] 2.2 Enhance explore API route with text score projection
    - File: `/src/app/api/content/explore/route.ts`
    - Modify query when `validatedParams.search` is present:
      - Add text score projection: `.select('title description tags type author submittedAt viewCount likeCount downloadCount')`
      - Add score field: `.select({ score: { $meta: 'textScore' } })`
      - Update sort to prioritize text score when search is active: `if (validatedParams.search) { sortOptions = { score: { $meta: 'textScore' }, ...sortOptions }; }`
    - Include textScore in API response transformation (lines 179-188)
    - Maintain backward compatibility for queries without search parameter
  - [x] 2.3 Update TypeScript types for search results
    - Update response type to include optional `score` field
    - Ensure type safety for textScore in transformed content
    - Update API response interface if needed
  - [x] 2.4 Ensure API layer tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify text scores are returned for search queries
    - Verify results are sorted by relevance when searching
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- Search queries return textScore field when search parameter is provided
- Results are sorted by text score for better relevance ranking
- No regression in existing filter and sort functionality
- API maintains consistent error response format

### Frontend Layer

#### Task Group 3: Loading States and Error Boundaries
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 2

- [x] 3.0 Complete loading states and error boundaries
  - [x] 3.1 Write 2-8 focused tests for UI components
    - Test ErrorBoundary catches and displays React errors
    - Test ErrorBoundary reset functionality works correctly
    - Test loading skeleton renders with proper animate-pulse classes
    - Test error.tsx files render error messages appropriately
    - Skip exhaustive component state testing
  - [x] 3.2 Create reusable ErrorBoundary component
    - File: `/src/components/ErrorBoundary.tsx`
    - Use `'use client'` directive
    - Implement React class component with `getDerivedStateFromError` and `componentDidCatch`
    - Accept props: `children`, `fallback` (optional), `onError` (optional callback)
    - Default fallback UI: Centered error message with "Try Again" button
    - Follow pattern from `/agent-os/standards/global/error-handling.md` (lines 362-417)
    - Include TypeScript interfaces for props and state
    - Use Tailwind CSS classes and shadcn/ui Card component for styling
  - [x] 3.3 Implement global error boundary
    - File: `/src/app/error.tsx`
    - Use `'use client'` directive
    - Accept `error` and `reset` props from Next.js
    - Display user-friendly error message
    - Show detailed error in development mode only
    - Follow pattern from `/agent-os/standards/global/error-handling.md` (lines 423-454)
  - [x] 3.4 Implement 9 loading.tsx files for major routes
    - Homepage: `/src/app/loading.tsx` - Grid of ContentCardSkeleton (reference: `/src/components/ContentGrid.tsx`)
    - Explore: `/src/app/explore/loading.tsx` - Filter section skeleton + ContentGrid skeleton
    - Content Detail: `/src/app/content/[id]/loading.tsx` - Full page skeleton (header, body, author, engagement metrics)
    - Content Edit: `/src/app/content/[id]/edit/loading.tsx` - Form skeleton matching edit form structure
    - Submit: `/src/app/submit/loading.tsx` - Form skeleton matching submission form
    - Submit Success: `/src/app/submit/success/loading.tsx` - Centered success card skeleton
    - Profile: `/src/app/profile/loading.tsx` - Profile header + content list (reference: `/src/app/profile/[userId]/loading.tsx`)
    - Sign In: `/src/app/auth/signin/loading.tsx` - Auth form skeleton
    - Sign Up: `/src/app/auth/signup/loading.tsx` - Registration form skeleton
    - Use consistent pattern: `bg-muted animate-pulse` classes
    - Match actual component dimensions and responsive breakpoints (sm:, md:, lg:)
    - Use Card components from shadcn/ui for consistency
  - [x] 3.5 Implement 8 route-specific error.tsx files
    - Explore: `/src/app/explore/error.tsx` - "Failed to load content. Try adjusting your filters."
    - Content Detail: `/src/app/content/[id]/error.tsx` - "Failed to load content details. This content may not exist."
    - Content Edit: `/src/app/content/[id]/edit/error.tsx` - "Failed to load editor. You may not have permission to edit this content."
    - Submit: `/src/app/submit/error.tsx` - "Failed to load submission form. Please try again."
    - Submit Success: `/src/app/submit/success/error.tsx` - "Failed to load confirmation. Your submission may still have been saved."
    - Profile: `/src/app/profile/error.tsx` - "Failed to load profile. Please try again."
    - Sign In: `/src/app/auth/signin/error.tsx` - "Failed to load sign in form. Please check your connection."
    - Sign Up: `/src/app/auth/signup/error.tsx` - "Failed to load registration form. Please try again."
    - Each uses `'use client'` directive
    - Accept `error` and `reset` props
    - Provide contextual error messages relevant to each route
    - Include "Try Again" button using reset function
    - Follow consistent styling pattern with global error boundary
  - [x] 3.6 Ensure UI component tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify ErrorBoundary catches errors correctly
    - Verify loading skeletons render with animate-pulse
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- Reusable ErrorBoundary component successfully catches React errors
- Global error.tsx prevents full app crashes
- All 9 loading.tsx files display skeleton loaders with consistent animate-pulse pattern
- All 9 error.tsx files (including global) provide contextual error handling
- Loading states match layout and dimensions of actual rendered pages
- All files use TypeScript with proper type safety
- Responsive design works across mobile, tablet, and desktop breakpoints

### Testing

#### Task Group 4: Integration & End-to-End Testing
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-3

- [x] 4.0 Review existing tests and fill critical gaps only
  - [x] 4.1 Review tests from Task Groups 1-3
    - Review database layer tests (2-8 tests from Task 1.1)
    - Review API layer tests (2-8 tests from Task 2.1)
    - Review UI component tests (2-8 tests from Task 3.1)
    - Total existing tests: approximately 6-24 tests
  - [x] 4.2 Analyze test coverage gaps for THIS feature only
    - Identify critical search workflows lacking test coverage:
      - Full search workflow: User enters search term → API returns scored results → UI displays results
      - Error boundary workflow: Error occurs → Boundary catches → User sees fallback → Reset works
      - Loading state workflow: User navigates → Loading skeleton appears → Data loads → Skeleton replaced
    - Focus ONLY on gaps related to search optimization and performance feature
    - Do NOT assess entire application test coverage
    - Prioritize end-to-end workflows over additional unit tests
  - [x] 4.3 Write up to 10 additional strategic tests maximum
    - Integration test: Search with compound text index returns results from title/description/tags
    - Integration test: Text score sorting ranks more relevant results higher
    - Integration test: Search combined with filters (tags, type, date) works correctly
    - Integration test: Error boundary prevents page crash when component throws error
    - Integration test: Loading states render before async data loads
    - Integration test: Route-specific error boundaries show contextual messages
    - E2E test: Complete search workflow from input to displayed results
    - E2E test: Error recovery workflow - trigger error, see boundary, reset, continue
    - Performance test (optional): Search query execution time with text index
    - Performance test (optional): Loading skeleton appears within acceptable time
    - Do NOT write comprehensive coverage for all edge cases
    - Skip accessibility, SEO, and performance tests unless business-critical
  - [x] 4.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's feature (tests from 1.1, 2.1, 3.1, and 4.3)
    - Expected total: approximately 16-34 tests maximum
    - Do NOT run the entire application test suite
    - Verify all critical workflows pass:
      - Search with text scores works end-to-end
      - Error boundaries catch and display errors
      - Loading states appear and disappear correctly
    - Fix any failing tests before marking complete

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 16-34 tests total)
- Critical search workflows are covered by integration tests
- Error boundary workflows are tested (error catch, display, reset)
- Loading state workflows are tested (appear, data load, disappear)
- End-to-end search workflow with highlighting is validated
- No more than 10 additional tests added by testing-engineer
- Testing focused exclusively on search optimization and performance feature

## Execution Order

Recommended implementation sequence:
1. **Database Layer** (Task Group 1) - Must be completed first
   - Text index changes are foundational for API enhancements
   - All other layers depend on proper index configuration
2. **API Layer** (Task Group 2) - Depends on Task Group 1
   - Search scoring requires compound text index from Task Group 1
   - API must be ready before frontend can display scores
3. **Frontend Layer** (Task Group 3) - Depends on Task Group 2
   - Loading states can be implemented independently
   - Error boundaries can be implemented independently
   - Both are independent of search scoring but part of same feature
4. **Testing** (Task Group 4) - Depends on Task Groups 1-3
   - Integration tests require all layers to be complete
   - End-to-end tests validate complete workflows

## Notes

### MongoDB Text Index Migration
- Dropping and recreating indexes is a database migration operation
- Test index changes in development environment first
- Verify search results maintain expected ordering
- Use MongoDB explain plan to confirm index usage
- Document migration steps for production deployment

### Performance Optimization Strategy
- Compound text index improves query efficiency vs separate indexes
- Text score calculation adds minimal overhead
- Loading states improve perceived performance with immediate feedback
- Error boundaries improve reliability by preventing cascade failures

### Loading State Pattern
- Follow existing skeleton pattern from `/src/app/profile/[userId]/loading.tsx`
- Use ContentCardSkeleton pattern from `/src/components/ContentGrid.tsx`
- Consistent use of `bg-muted animate-pulse` classes
- Match responsive breakpoints (sm:, md:, lg:) of actual components
- Use shadcn/ui Card components for consistent styling

### Error Boundary Hierarchy
- Global error.tsx catches all unhandled errors across entire app
- Route-specific error.tsx provides contextual error handling per page
- Each route can customize error messaging and recovery actions
- All use consistent styling and user experience patterns
- Follow Next.js App Router conventions for error.tsx files

### Backward Compatibility
- Compound text index replaces separate indexes transparently
- Existing `$text` search queries continue to work without modification
- Text score is optional enhancement - existing clients unaffected
- Error boundaries and loading states are additive features

### Test-Driven Development Approach
- Each task group starts with writing 2-8 focused tests (x.1 sub-task)
- Implementation follows based on test requirements
- Each task group ends with running ONLY those specific tests (final sub-task)
- Testing-engineer adds maximum 10 additional tests for critical gaps
- Total expected tests: approximately 16-34 tests for entire feature
