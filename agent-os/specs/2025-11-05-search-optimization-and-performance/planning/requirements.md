# Spec Requirements: Search Optimization & Performance

## Initial Description
Feature #10: Search Optimization & Performance.

Feature description:
- Add MongoDB text indexes for faster search queries
- Implement search result highlighting
- Create tag autocomplete for submission form
- Optimize image loading with Next.js Image component
- Add loading states and error boundaries throughout the app

## Requirements Discussion

### First Round Questions

**Q1:** I assume you want to create a compound text index on the Content model that includes title, description, and tags fields for comprehensive search. Should this index also include any weights to prioritize certain fields (e.g., title matches ranked higher than description matches)?

**Answer:** MongoDB Text Index: Include tags field in the text index (no compound needed for title/description)

**Q2:** For search result highlighting, I'm thinking we should implement server-side highlighting using MongoDB's `$meta: "textScore"` and return snippets with matched terms highlighted. Should the highlighting be done on the server or client-side, and which fields should show highlights (title, description, both)?

**Answer:** Search Result Highlighting: Server-side with MongoDB's $meta: "textScore"

**Q3:** For tag autocomplete, should we fetch all unique tags from the database on component mount, or implement a real-time search endpoint that returns matching tags as the user types? What's the expected volume of tags in your system?

**Answer:** Tag Autocomplete: Current implementation is sufficient

**Q4:** Regarding image optimization with Next.js Image component, I assume we should wrap all content thumbnail images and user avatars. Should we also implement responsive image sizes with the `sizes` prop, and what loading strategy (lazy, eager, priority) should we use for above-the-fold vs below-the-fold images?

**Answer:** Image Optimization: Not needed for MVP

**Q5:** For loading states, should we add them to all major routes (homepage, explore, content detail, profile, submit form) or focus on specific high-traffic pages? Should we use skeleton loaders or simple spinners?

**Answer:** Loading States: Yes, add for all major routes

**Q6:** I'm thinking we should implement error boundaries at both the global app level and per-route level for granular error handling. Should we also create a reusable ErrorBoundary component that can be customized per page, and should errors be logged to an external service or just shown to users?

**Answer:** Error Boundaries: Both global and route-specific plus reusable ErrorBoundary component

**Q7:** For performance targets, are there specific metrics you're aiming for (e.g., search queries under 200ms, initial page load under 2 seconds, etc.), or should I focus on implementing best practices without specific benchmarks for this MVP?

**Answer:** Performance Targets: No specific targets for MVP

**Q8:** Regarding loading state patterns, should we follow a consistent pattern across all routes? For example, using the same skeleton loader design from Explore page if it exists, or should each route have contextually appropriate loading indicators?

**Answer:** Loading State Pattern: Follow existing skeleton loader pattern with animate-pulse

**Q9:** Are there any specific aspects of search optimization or performance improvements you want to explicitly exclude from this feature (e.g., caching layers, CDN setup, query result pagination changes, advanced search filters)?

**Answer:** Scope Exclusions: None

### Existing Code to Reference
No specific similar features were identified by the user for reference.

### Follow-up Questions

**Follow-up 1:** For the MongoDB text index, you mentioned "no compound needed for title/description" but also want to include tags. Should I create a compound text index that replaces both existing indexes: `{ title: 'text', description: 'text', tags: 'text' }`, or keep them separate?

**Answer:** Create a compound text index that replaces both existing indexes: `{ title: 'text', description: 'text', tags: 'text' }`

**Follow-up 2:** For search result highlighting, which specific fields should be highlighted in the search results - just the title, or both title and description?

**Answer:** Just the title and description fields in search results.

**Follow-up 3:** You mentioned adding loading states to "all major routes". Could you specify which routes these are? For example: homepage (`/`), explore (`/explore`), content detail (`/content/[id]`), profile (`/profile`), submit form (`/submit`), auth pages (`/auth/*`), etc.?

**Answer:** Add loading states to all of these routes:
- `/` (homepage)
- `/explore` (explore page)
- `/content/[id]` (content detail)
- `/content/[id]/edit` (edit page)
- `/submit` (submission form)
- `/submit/success` (success page)
- `/profile` (own profile)
- `/auth/signin` and `/auth/signup` (auth pages)

**Follow-up 4:** For error boundaries, should the route-specific ones be placed at the page component level, layout level, or both? Also, should each route have its own error boundary or can related routes share one (e.g., all auth routes share one error boundary)?

**Answer:** Route-specific error boundaries should be placed at the same route level as loading states (one per major route).

## Visual Assets

### Files Provided:
No visual assets provided.

## Requirements Summary

### Functional Requirements

**MongoDB Text Search Optimization:**
- Create a single compound text index on the Content model: `{ title: 'text', description: 'text', tags: 'text' }`
- This index will replace any existing separate text indexes on title and description
- Server-side highlighting using MongoDB's `$meta: "textScore"`
- Highlight matched terms in title and description fields only in search results

**Tag Autocomplete:**
- Current implementation is sufficient - no changes needed for MVP

**Image Optimization:**
- Not needed for MVP - defer to future iteration

**Loading States:**
- Implement loading states for all major routes using existing skeleton loader pattern with animate-pulse
- Routes requiring loading states:
  - `/` (homepage)
  - `/explore` (explore page)
  - `/content/[id]` (content detail)
  - `/content/[id]/edit` (edit page)
  - `/submit` (submission form)
  - `/submit/success` (success page)
  - `/profile` (own profile)
  - `/auth/signin` (auth pages)
  - `/auth/signup` (auth pages)

**Error Boundaries:**
- Create a reusable ErrorBoundary component that can be customized per page
- Implement both global app-level error boundary and route-specific error boundaries
- Place route-specific error boundaries at the same route level as loading states (one per major route)
- Each major route should have its own error boundary for granular error handling

### Reusability Opportunities
- Follow existing skeleton loader pattern with animate-pulse for consistency
- Use patterns from any existing loading states in the codebase
- Leverage Next.js App Router's loading.tsx and error.tsx conventions

### Scope Boundaries

**In Scope:**
- MongoDB text index creation and optimization
- Server-side search result highlighting for title and description
- Loading states for 9 major routes using skeleton loaders
- Reusable ErrorBoundary component
- Global and route-specific error boundaries for all major routes
- Following existing animate-pulse skeleton pattern

**Out of Scope:**
- Image optimization (deferred from MVP)
- Tag autocomplete improvements (current implementation sufficient)
- Specific performance benchmarks or targets
- Caching layers
- CDN setup
- Query result pagination changes
- Advanced search filters
- External error logging service integration

### Technical Considerations
- Use MongoDB text index with compound fields (title, description, tags)
- Leverage MongoDB's `$meta: "textScore"` for server-side highlighting
- Follow Next.js App Router conventions for loading.tsx and error.tsx files
- Maintain consistency with existing skeleton loader patterns using animate-pulse utility
- Error boundaries should allow for per-route customization while sharing a common base component
- Focus on implementing best practices without specific performance metrics for MVP
