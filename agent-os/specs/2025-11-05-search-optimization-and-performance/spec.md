# Specification: Search Optimization & Performance

## Goal
Enhance application performance and user experience by optimizing MongoDB search queries with text indexes, implementing search result highlighting, adding comprehensive loading states, and establishing error boundaries throughout the application.

## User Stories
- As a user, I want search results to load quickly so that I can find content efficiently
- As a user, I want to see which parts of search results matched my query so that I can quickly identify relevant content
- As a user, I want to see loading indicators when navigating between pages so that I know the application is working
- As a user, I want graceful error handling so that temporary issues don't break my entire experience

## Core Requirements

### Functional Requirements
- MongoDB compound text index on Content model for fast full-text search across title, description, and tags
- Server-side search result highlighting using MongoDB's `$meta: "textScore"` for matched terms
- Loading states for all 9 major application routes using skeleton loaders
- Reusable ErrorBoundary component with both global and route-specific implementations
- Consistent animate-pulse skeleton pattern matching existing ContentGrid and Profile page loaders

### Non-Functional Requirements
- Search queries should leverage MongoDB text indexes for improved performance
- Loading states must be responsive and follow existing Tailwind CSS patterns
- Error boundaries must prevent cascading failures while providing user-friendly feedback
- All components must maintain TypeScript type safety
- Implementation must follow Next.js App Router conventions (loading.tsx and error.tsx files)

## Visual Design
No visual mockups provided. Follow existing skeleton loader patterns:
- Reference: `/src/app/profile/[userId]/loading.tsx` for skeleton structure
- Reference: `/src/components/ContentGrid.tsx` for ContentCardSkeleton pattern
- Key UI elements: Use `bg-muted animate-pulse` classes for skeleton elements
- Maintain responsive breakpoints with Tailwind's sm:, md:, lg: prefixes

## Reusable Components

### Existing Code to Leverage
- **Skeleton Loaders**: ContentCardSkeleton in ContentGrid.tsx uses `animate-pulse` with responsive sizing
- **Profile Loading**: Profile loading.tsx demonstrates Card-based skeleton structure with proper spacing
- **Search Implementation**: `/src/app/api/content/explore/route.ts` already has `$text` search query pattern
- **Content Model**: `/src/lib/models/Content.ts` has existing text indexes on title and description fields (lines 255-256)
- **Error Patterns**: Existing API routes use consistent error response format with success/error fields

### New Components Required
- **ErrorBoundary Component**: No existing error boundary found - need reusable component with customizable fallback UI
- **Compound Text Index**: Need to replace separate text indexes with single compound index
- **Search Highlighting Service**: Need server-side highlighting logic for search results
- **Loading Files**: Need loading.tsx files for routes that don't have them yet

## Technical Approach

### Database: MongoDB Text Index Optimization
**Update Content Model** (`/src/lib/models/Content.ts`):
- Remove existing separate text indexes: `ContentSchema.index({ title: 'text' });` (line 255) and `ContentSchema.index({ description: 'text' });` (line 256)
- Replace with single compound text index: `ContentSchema.index({ title: 'text', description: 'text', tags: 'text' });`
- This compound index enables efficient full-text search across all three fields in a single query
- MongoDB will automatically handle text search scoring and relevance ranking

**Index Benefits**:
- Single index reduces index maintenance overhead
- Supports combined text search across title, description, and tags
- Maintains compatibility with existing `$text` search queries in explore API route

### API: Search Result Highlighting
**Enhance Explore API Route** (`/src/app/api/content/explore/route.ts`):
- Add text score projection to search queries when `search` parameter is present
- Use MongoDB's `$meta: "textScore"` to get relevance scores
- Modify query projection: `.select({ score: { $meta: "textScore" } })`
- Sort by text score for better result relevance: `.sort({ score: { $meta: "textScore" } })`
- Return text score in API response for client-side highlighting reference

**Highlighting Strategy**:
- Server provides relevance score via `$meta: "textScore"`
- MongoDB automatically identifies matching terms in indexed fields
- Client can use score to prioritize display of higher-scoring results
- No need for separate highlighting markup - focus on score-based ranking

### Frontend: Loading States
**Implement loading.tsx for 9 Major Routes**:

1. **Homepage** (`/src/app/loading.tsx`): Grid of ContentCardSkeleton components
2. **Explore Page** (`/src/app/explore/loading.tsx`): Filters + ContentGrid skeleton
3. **Content Detail** (`/src/app/content/[id]/loading.tsx`): Full-page content skeleton with header, body, author info, engagement metrics
4. **Content Edit** (`/src/app/content/[id]/edit/loading.tsx`): Form skeleton with input fields
5. **Submit Page** (`/src/app/submit/loading.tsx`): Form skeleton matching submission form structure
6. **Submit Success** (`/src/app/submit/success/loading.tsx`): Centered card skeleton
7. **Profile Page** (`/src/app/profile/loading.tsx`): Profile header + content list skeleton (already exists at `/src/app/profile/[userId]/loading.tsx`, extend for own profile)
8. **Sign In** (`/src/app/auth/signin/loading.tsx`): Auth form skeleton with email/password fields
9. **Sign Up** (`/src/app/auth/signup/loading.tsx`): Auth form skeleton with registration fields

**Loading Pattern Standards**:
- Use `animate-pulse` utility class for animation
- Use `bg-muted` for skeleton backgrounds (light mode compatible)
- Match actual component dimensions and layout structure
- Include responsive classes (sm:, md:, lg:) to match real components
- Use Card components from shadcn/ui for consistent styling

### Frontend: Error Boundaries
**Create Reusable ErrorBoundary Component** (`/src/components/ErrorBoundary.tsx`):
- React class component with `getDerivedStateFromError` and `componentDidCatch`
- Accept props: `children`, `fallback` (optional custom UI), `onError` (optional callback)
- Default fallback UI: Centered error message with "Try Again" button that resets error state
- Follow pattern from `/agent-os/standards/global/error-handling.md` (lines 362-417)
- Include TypeScript interfaces for props and state

**Implement Global Error Boundary** (`/src/app/error.tsx`):
- Next.js App Router error file for global error handling
- Use `'use client'` directive
- Accept `error` and `reset` props from Next.js
- Display user-friendly error message
- Log error to console in development mode
- Follow pattern from `/agent-os/standards/global/error-handling.md` (lines 423-454)

**Implement Route-Specific Error Boundaries**:
Create error.tsx files for each major route (9 total):
1. `/src/app/error.tsx` (global - catches all unhandled errors)
2. `/src/app/explore/error.tsx` (explore page specific)
3. `/src/app/content/[id]/error.tsx` (content detail specific)
4. `/src/app/content/[id]/edit/error.tsx` (edit page specific)
5. `/src/app/submit/error.tsx` (submission form specific)
6. `/src/app/submit/success/error.tsx` (success page specific)
7. `/src/app/profile/error.tsx` (profile page specific)
8. `/src/app/auth/signin/error.tsx` (sign in specific)
9. `/src/app/auth/signup/error.tsx` (sign up specific)

**Error Boundary Hierarchy**:
- Global error.tsx catches unhandled errors across entire app
- Route-specific error.tsx provides contextual error handling per page
- Each route error boundary can customize messaging and recovery actions
- All use consistent styling and user experience patterns

### Testing: Coverage Requirements
**Unit Tests**:
- Test ErrorBoundary component error capture and recovery
- Test loading skeleton components render correctly
- Test text index query performance with sample data

**Integration Tests**:
- Test search API with compound text index returns correct results
- Test search with text score returns relevance-ranked results
- Test error boundaries catch and display errors appropriately
- Test loading states appear during route navigation

**API Tests**:
- Test explore API with search parameter returns scored results
- Test explore API maintains existing filter functionality
- Test error responses follow consistent format

## Implementation Considerations

### MongoDB Migration
- Dropping and recreating indexes requires database migration
- Existing queries using `$text` search will continue to work with compound index
- No application code changes required for basic search functionality
- Text score sorting is additive enhancement to existing search

### Performance Impact
- Compound text index may be larger than separate indexes but more efficient for queries
- Text score calculation adds minimal overhead to search queries
- Loading states improve perceived performance by providing immediate feedback
- Error boundaries prevent full page crashes, improving reliability

### Backward Compatibility
- Compound text index replaces separate indexes transparently
- Existing search API queries continue to work without modification
- Text score is optional enhancement - existing clients unaffected
- Error boundaries are additive - don't affect existing error handling

### Development Workflow
- Test index creation in development environment first
- Verify search results maintain expected ordering
- Test loading states across different connection speeds
- Verify error boundaries with intentional error triggers

## Out of Scope

### Explicitly Excluded from MVP
- **Image Optimization**: Not implementing Next.js Image component optimization - deferred to future iteration
- **Tag Autocomplete Enhancements**: Current tag autocomplete implementation is sufficient for MVP
- **Performance Benchmarks**: No specific performance targets or measurement tools for MVP
- **Caching Layers**: No Redis or in-memory caching implementation
- **CDN Setup**: No content delivery network configuration
- **Query Result Pagination Changes**: Existing pagination logic remains unchanged
- **Advanced Search Filters**: No additional search filter types beyond existing functionality
- **External Error Logging**: No Sentry or external error tracking service integration
- **Client-Side Highlighting Markup**: Using text score only, not implementing highlighted snippets in UI

## Success Criteria

### Search Performance
- Search queries successfully use compound text index (verify with MongoDB explain plan)
- Search results include text score when search parameter is provided
- No regression in existing search functionality

### Loading States
- All 9 major routes display appropriate loading skeletons during navigation
- Loading states match visual design of final rendered pages
- Skeleton loaders use consistent animate-pulse animation pattern
- Loading states are responsive across mobile, tablet, and desktop breakpoints

### Error Handling
- Reusable ErrorBoundary component successfully catches and displays React errors
- Global error boundary prevents full application crashes
- Route-specific error boundaries provide contextual error messages
- Users can recover from errors using "Try Again" functionality
- Error states follow consistent visual design pattern

### Code Quality
- All components maintain TypeScript type safety with no type errors
- Loading and error files follow Next.js App Router conventions
- Implementation follows existing coding standards in `/agent-os/standards/`
- Code passes existing linting and formatting rules
- Test coverage for new components and functionality
