# Specification: Related Content & Recommendations

## Goal
Enhance content discovery by implementing intelligent tag-based and author-based recommendation algorithms that surface relevant content on detail and profile pages, encouraging deeper platform engagement and knowledge exploration.

## User Stories
- As a user viewing content, I want to see related articles/presentations so that I can explore similar topics
- As a user viewing content, I want to see more content from the same author so that I can discover their other contributions
- As a user viewing a profile, I want to see the author's content sorted by relevance to help me understand their expertise areas
- As a content contributor, I want my related work to be surfaced automatically so that users can discover more of my contributions

## Core Requirements

### Functional Requirements

#### Related Content Section (Content Detail Pages)
- Display 6 related items on desktop, 4 on mobile viewports
- Use ContentCard component from Explore page for visual consistency
- Show items in a responsive grid layout (no carousels or infinite scroll)
- Require minimum 1 shared tag for content to appear in recommendations
- Fallback to latest content of same type when no shared tags exist
- Exclude the current content item from recommendations

#### Recommendation Algorithm - Related Content
Three-tier ranking system:

1. **Primary: Shared Tag Count**
   - Calculate number of tags in common between current content and candidates
   - Items with more shared tags rank higher
   - Minimum 1 shared tag required

2. **Secondary: Same Author Bonus**
   - Within groups of items with identical tag counts, prioritize same-author content first
   - Same-author items appear before other authors' items

3. **Tertiary: Engagement Score**
   - Within same tag count + author status groups, sort by engagement
   - Formula: `engagementScore = (viewCount * 1) + (likeCount * 3)`
   - Higher engagement ranks higher

4. **Stable Tie-breaker**
   - Use `_id` ascending for consistent ordering when all factors equal

#### "More from this Author" Section

**Content Detail Page Context:**
- Display 6 items on desktop, 4 on mobile
- Include all author's content (may repeat items from Related Content section)
- Sort by shared tags with current content, then recency
- Use same ContentCard component and grid layout

**Profile Page Context:**
- Display 6 items on desktop, 4 on mobile
- Show all content by profile owner
- Sort by most recent first
- May need adjustment to existing profile page implementation

#### Recommendation Algorithm - More from this Author

**For Content Detail Pages:**
1. **Primary: Shared Tag Count** - Most tags in common with current content
2. **Secondary: Recency** - Within same tag count, newest submissions first
3. **Tie-breaker: `_id` ascending**

**For Profile Pages:**
1. **Primary: Recency** - Most recent submissions first
2. **Tie-breaker: `_id` ascending**

### Non-Functional Requirements
- Real-time calculation (no pre-computed relationships at this stage)
- Efficient MongoDB queries using compound indexes
- Fetch only necessary fields for card display to minimize data transfer
- Responsive layout matching Explore page patterns
- Graceful handling of edge cases (no tags, single author content, etc.)
- Performance acceptable for internal team tool scale

## Visual Design
- No visual mockups provided
- Follow existing Explore page grid design patterns
- Use ContentCard component for consistency
- Responsive breakpoints:
  - Mobile (< 1024px): 2-column grid (4 items)
  - Desktop (>= 1024px): 3-column grid (6 items)
- Sections displayed below main content and comment section on detail pages
- Use Tailwind classes: `grid-cols-2 lg:grid-cols-3` pattern

## Reusable Components

### Existing Code to Leverage

**Components:**
- `/src/components/ContentCard.tsx` - Reuse for all recommendation displays
- `/src/components/ui/card.tsx` - Base card component from shadcn/ui
- `/src/components/EmptyState.tsx` - For fallback when no recommendations
- Grid layout patterns from `/src/app/explore/page.tsx`

**Pages:**
- `/src/app/content/[id]/page.tsx` - Add Related Content and More from Author sections
- `/src/app/profile/[userId]/page.tsx` - May need adjustments to content sorting

**API Patterns:**
- `/src/app/api/content/explore/route.ts` - Reference for query building, pagination, population
- Tag-based filtering using `$in` operator
- Author filtering using ObjectId matching
- Sorting and limiting result sets

**Models:**
- `/src/lib/models/Content.ts` - Access tags, author, engagement metrics
- Existing indexes: tags (1), author (1), submittedAt (-1)
- Fields: `_id`, `title`, `description`, `type`, `tags`, `author`, `viewCount`, `likeCount`, `submittedAt`

**Utilities:**
- Responsive breakpoint hooks (if available)
- Card rendering logic
- MongoDB connection and query patterns

### New Components Required

**RelatedContentSection Component**
- Client or Server component for content detail pages
- Fetches and displays related content grid
- Handles loading states and empty states
- Why new: Specific logic for related content algorithm and section layout

**MoreFromAuthorSection Component**
- Client or Server component for content detail and profile pages
- Fetches and displays author's other content
- Context-aware sorting (detail page vs profile page)
- Why new: Different sorting logic based on context, separate from Related Content

**API Endpoints (New):**
- `GET /api/content/[id]/related` - Returns related content using algorithm
- `GET /api/content/author/[authorId]` - Returns author's content with context-aware sorting
  - Query param: `?currentContentId=[id]` for detail page context
  - Without param: default to recency sort for profile page

## Technical Approach

### Database

**Schema Changes:**
- No schema changes required
- Content model already has all necessary fields

**Indexing Requirements:**
- Add compound index for optimized queries:
  ```javascript
  db.contents.createIndex({
    tags: 1,
    author: 1,
    viewCount: -1,
    likeCount: -1
  })
  ```
- Existing indexes remain:
  - `{ title: 'text' }`
  - `{ description: 'text' }`
  - `{ tags: 1 }`
  - `{ author: 1 }`
  - `{ submittedAt: -1 }`

**Query Strategy:**
- Use MongoDB aggregation pipeline for complex sorting
- Calculate engagement score in pipeline using `$add` and `$multiply`
- Use `$setUnion` or array intersection logic for shared tag counting
- Limit results to 6 items (frontend handles responsive display reduction to 4)

### API

**New Endpoint 1: GET /api/content/[id]/related**

Request:
```
GET /api/content/{contentId}/related
Authorization: Required (NextAuth session)
```

Response:
```json
{
  "success": true,
  "data": {
    "related": [
      {
        "_id": "...",
        "title": "...",
        "description": "...",
        "type": "presentation",
        "tags": ["react", "nextjs"],
        "author": {
          "_id": "...",
          "firstName": "...",
          "lastName": "..."
        },
        "viewCount": 42,
        "likeCount": 8,
        "submittedAt": "2025-01-15T..."
      }
    ],
    "count": 6
  }
}
```

Algorithm Implementation:
```typescript
// Aggregation pipeline approach
1. Match: Exclude current content, require at least 1 shared tag
2. AddFields: Calculate sharedTagCount, isSameAuthor, engagementScore
3. Sort: By sharedTagCount desc, isSameAuthor desc, engagementScore desc, _id asc
4. Limit: 6
5. Lookup/Populate: Author details
6. Fallback: If empty results, fetch latest 6 of same content type
```

**New Endpoint 2: GET /api/content/author/[authorId]**

Request:
```
GET /api/content/author/{authorId}?currentContentId={optionalContentId}
Authorization: Required (NextAuth session)
```

Response:
```json
{
  "success": true,
  "data": {
    "content": [
      {
        "_id": "...",
        "title": "...",
        // ... same fields as related content
      }
    ],
    "count": 6
  }
}
```

Behavior:
- If `currentContentId` provided: Sort by shared tags with that content, then recency
- If no `currentContentId`: Sort by recency only
- Always limit to 6 items
- Populate author details

**Error Handling:**
- 401 Unauthorized: No valid session
- 404 Not Found: Content or author doesn't exist
- 400 Bad Request: Invalid ID format
- 500 Internal Server Error: Database errors

**Validation:**
- Use Zod to validate route parameters (ObjectId format)
- Validate query parameters (currentContentId if present)

### Frontend

**Components to Create/Modify:**

1. **RelatedContentSection.tsx** (New)
   - Location: `/src/components/RelatedContentSection.tsx`
   - Type: Client component with loading states
   - Props: `contentId: string`
   - Fetches data from `/api/content/[id]/related`
   - Renders grid of ContentCard components
   - Shows loading skeleton during fetch
   - Shows EmptyState if no recommendations

2. **MoreFromAuthorSection.tsx** (New)
   - Location: `/src/components/MoreFromAuthorSection.tsx`
   - Type: Client component with loading states
   - Props: `authorId: string, currentContentId?: string, title?: string`
   - Fetches data from `/api/content/author/[authorId]`
   - Passes currentContentId for context-aware sorting
   - Renders grid of ContentCard components
   - Handles empty state when author has no other content

3. **Update ContentDetailPage** (`/src/app/content/[id]/page.tsx`)
   - Add RelatedContentSection below comment section
   - Add MoreFromAuthorSection below related content
   - Pass contentId and authorId props
   - Maintain existing responsive layout patterns

4. **Update ProfilePage** (`/src/app/profile/[userId]/page.tsx`)
   - Consider replacing ContentList with MoreFromAuthorSection for consistency
   - Or modify ContentList component to use new sorting API
   - Ensure 6 desktop / 4 mobile limit applied

**Responsive Grid Pattern:**
```tsx
<div className="grid grid-cols-2 gap-4
                sm:gap-6
                lg:grid-cols-3">
  {content.slice(0, isDesktop ? 6 : 4).map(item => (
    <ContentCard key={item._id} content={item} />
  ))}
</div>
```

**Section Layout Pattern:**
```tsx
<section className="mt-8 sm:mt-10 lg:mt-12">
  <h2 className="text-xl font-semibold mb-4
                 sm:text-2xl sm:mb-6">
    Related Content
  </h2>
  {/* Grid of cards */}
</section>
```

### Testing

**Backend API Tests:**
- Test related content algorithm with various tag combinations
- Verify same-author prioritization within tag count groups
- Validate engagement score calculation and sorting
- Test fallback to same content type when no shared tags
- Test author content endpoint with and without currentContentId
- Verify edge cases: no tags, single content, same-author-only scenarios
- Test pagination limits (6 items max)
- Test authentication requirements

**Frontend Component Tests:**
- Test RelatedContentSection renders cards correctly
- Test loading states and empty states
- Test responsive grid rendering (2-col vs 3-col)
- Test MoreFromAuthorSection with different contexts
- Test integration with ContentCard component
- Test error handling and fallback UI

**Integration Tests:**
- Test end-to-end flow from detail page to related content click
- Verify data consistency between API and UI
- Test responsive behavior at different viewport sizes
- Test performance with large datasets

**Performance Tests:**
- Measure query execution time for related content algorithm
- Verify index usage with MongoDB explain plans
- Test with datasets of varying sizes
- Monitor memory usage during aggregation

## Out of Scope
- "See More" links to expanded related content views
- Carousel or slider UI patterns for recommendations
- Infinite scroll for related content
- Machine learning or collaborative filtering algorithms
- Pre-computed relationships or Redis caching (deferred to future optimization)
- User preference-based recommendations
- Personalized recommendations based on viewing history
- A/B testing of recommendation algorithms
- Analytics tracking for recommendation click-through rates (covered in future Feature #11)
- Recommendation explanations ("Recommended because...")
- User ability to hide/dismiss recommendations
- Admin controls for recommendation weights or algorithm tuning

## Success Criteria

**Functional Success:**
- Related content appears on all content detail pages with 1+ shared tags
- Algorithm correctly prioritizes by shared tags, same author, then engagement
- Fallback displays latest content when no shared tags exist
- More from this author section displays correctly on detail and profile pages
- Responsive display shows 6 items on desktop, 4 on mobile
- Empty states handled gracefully when no recommendations available

**Performance Success:**
- Related content queries execute in < 200ms for typical datasets
- MongoDB compound index reduces query time by 50%+ compared to without index
- Page load time increase < 100ms with addition of recommendation sections
- No N+1 query problems (use population/joins efficiently)

**User Experience Success:**
- Visual consistency maintained with existing ContentCard design
- Loading states prevent layout shift
- Recommendations encourage users to explore 2+ additional content items per session
- Users can navigate seamlessly between related content

**Technical Success:**
- All API endpoints return proper status codes and error messages
- Zod validation catches invalid requests
- TypeScript types enforced throughout recommendation flow
- Test coverage > 80% for new API routes and components
- Code follows all standards defined in agent-os/standards/
