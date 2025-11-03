# Spec Requirements: Related Content & Recommendations

## Initial Description
Feature #8: Related Content & Recommendations.

The user wants to proceed with Feature #8 from the roadmap: "Related Content & Recommendations"

Based on the roadmap, this feature includes:
- Building a related content algorithm based on shared tags and same author
- Displaying 4-6 related items on detail pages
- Optimizing MongoDB queries for efficient tag-based lookup
- Adding "more from this author" section on profile pages

## Product Context

### How This Feature Fits the Mission
FrontHub is a centralized knowledge platform for Ekino's Front-End team. This Related Content & Recommendations feature directly supports the mission by:
- **Enhancing Discovery**: Automatically surfaces relevant resources based on shared tags and authors, encouraging serendipitous learning
- **Increasing Engagement**: Related content keeps users exploring the platform longer, discovering more resources
- **Promoting Knowledge Reuse**: By connecting similar resources, users can find multiple perspectives on the same topic
- **Recognition for Contributors**: "More from this author" sections highlight individual contributions and expertise areas

### Roadmap Position
This is Feature #8 of 12 in the roadmap. It builds on:
- **Feature #4 (Content Detail Page)**: Where related content will be displayed
- **Feature #6 (User Profiles)**: Where "more from this author" sections will appear
- **Feature #7 (Engagement Features)**: Which provides engagement metrics (views, likes) used in recommendation algorithms

The feature is marked as `S` (Small) size and comes after core CRUD and engagement features are complete, before advanced features like file storage optimization and analytics.

## Requirements Discussion

### First Round Questions

**Q1:** For the related content algorithm, I'm assuming we should prioritize items by number of shared tags first (most tags in common ranked highest), then by same author as a secondary factor. Is that the right approach, or should author matching be weighted differently?

**Answer:** Number of shared tags is priority 1, same author is a bonus tiebreaker when tag counts are equal.

**Q2:** For the display of 4-6 related items on detail pages, I'm thinking we show 6 items on desktop and 4 on mobile for responsive optimization. Should we use the same card design as the Explore page grid, or create a more compact variant?

**Answer:** 6 desktop / 4 mobile is perfect. Use the same card design as Explore page for consistency.

**Q3:** For MongoDB optimization, I assume we should create compound indexes on the tags array field and potentially cache popular tag combinations. Should we also consider a separate "related content" collection that pre-computes relationships, or is real-time calculation acceptable for this scale?

**Answer:** Real-time calculation is fine for now. Compound index on tags array is good. No need for pre-computed relationships at this stage.

**Q4:** For the "more from this author" section on profile pages, should this exclude the current content item being viewed (if on a detail page), or show all available content from that author?

**Answer:** Need clarification - see follow-up questions.

**Q5:** Should related content results respect any minimum threshold (e.g., at least 1 shared tag, or at least 2 shared tags) before displaying recommendations, or should we show results even with weak connections?

**Answer:** Minimum 1 shared tag required. If no shared tags exist, show nothing or fallback to "latest content" from the same content type.

**Q6:** For the recommendation algorithm, should we incorporate engagement metrics (views, likes) as a ranking factor, or purely use content similarity (tags + author)?

**Answer:** Incorporate engagement as a secondary ranking factor: within groups of items with same tag count, prioritize higher engagement.

**Q7:** Should the related content section on detail pages have a "See More" link that goes to a filtered Explore page showing all related results, or just display the top 4-6 and leave it at that?

**Answer:** Just display the top 4-6 items. No "See More" link needed for this iteration.

**Q8:** Is there anything you explicitly DON'T want in this feature? For example, should we avoid recommendation carousels, complex ML-based algorithms, or infinite-scroll related content?

**Answer:** Avoid complex ML algorithms and infinite scroll. Keep it simple with tag-based + author-based logic. No carousels - just a clean grid display.

### Follow-up Questions

**Follow-up 1:** For the "more from this author" section, when it appears on a content detail page, should it:
a) Exclude the current content item being viewed?
b) Show all available content from that author (potentially repeating the current item)?

**Answer:** Show all available content from that author, potentially repeating items from the related section.

**Follow-up 2:** For the "more from this author" sorting, should we prioritize by:
a) Most recently submitted first?
b) Most engagement (views + likes) first?
c) Most shared tags with current content first?

**Answer:** Common tags primary, then for similar number of tags most recent.

**Follow-up 3:** Should the "more from this author" section on profile pages show:
a) The same 6 desktop / 4 mobile limit as related content?
b) A different number of items?
c) All content with pagination?

**Answer:** 6 desktop / 4 mobile (same as Related Content section).

**Follow-up 4:** For engagement metrics ranking, what formula should we use?
a) Simple addition: views + likes
b) Weighted formula: (views * weight) + (likes * higher_weight)
c) Ratio-based: likes / views

**Answer:** Weighted formula: Views * 1 + Likes * 3.

**Follow-up 5:** For the related content algorithm's secondary ranking by author, within a group of items with the SAME tag count, should we:
a) Show items by the same author first, then others?
b) Mix them together and just use engagement metrics?

**Answer:** Within each group of items with the SAME tag count, prioritize items by the same author first.

### Existing Code to Reference

**Similar Features Identified:**
- Explore page (`/explore`): Grid display, card design, responsive layout
- Content detail page (`/content/[id]`): Location where related content section will be added
- User profile page (`/profile/[id]`): Location where "more from this author" section will be added
- Engagement metrics: Views and likes tracking already implemented in Feature #7

**Components to Potentially Reuse:**
- Content card component from Explore page
- Grid layout patterns
- Loading states and error handling patterns

**Backend Logic to Reference:**
- Content query patterns from Explore page API
- User content fetching from profile page API
- Engagement metrics aggregation from Feature #7

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
No visual mockups required for this feature. The design will follow existing patterns from the Explore page grid and content detail page layouts.

## Requirements Summary

### Functional Requirements

#### Related Content Section (Content Detail Pages)

**Display Requirements:**
- Show 6 related items on desktop viewports
- Show 4 related items on mobile viewports
- Use the same card design as Explore page for consistency
- Display as a clean grid (no carousels or infinite scroll)
- Section appears on content detail pages below the main content

**Algorithm Logic (Priority Order):**
1. **Primary ranking**: Number of shared tags (descending)
   - Items with more tags in common rank higher
   - Minimum 1 shared tag required to appear in results

2. **Secondary ranking (within same tag count groups)**: Same author bonus
   - Within groups of items with identical tag counts, prioritize items by the same author first
   - Items by the same author appear before items by other authors

3. **Tertiary ranking (within same tag count + author status)**: Engagement metrics
   - Use weighted formula: `(views * 1) + (likes * 3)`
   - Higher engagement scores rank higher

**Fallback Behavior:**
- If no items with shared tags exist, show latest content from the same content type
- If no content of the same type exists, show nothing

**Query Optimization:**
- Implement compound index on tags array field in MongoDB
- Use real-time calculation (no pre-computed relationships)
- Optimize query to fetch only necessary fields for card display

#### "More from this Author" Section

**Profile Page Implementation:**
- Show 6 items on desktop
- Show 4 items on mobile
- Use same card design as Explore page
- Display all content by the profile owner

**Content Detail Page Implementation:**
- Show 6 items on desktop (same as related content)
- Show 4 items on mobile (same as related content)
- Include all content by the author (may repeat items from related section)
- Appears as a separate section from "Related Content"

**Sorting Logic (Priority Order):**
1. **Primary ranking**: Number of shared tags with current content (descending)
   - When viewing a specific content item, prioritize author's other content with most shared tags

2. **Secondary ranking (within same tag count)**: Most recent first
   - For items with the same number of shared tags, show newest submissions first

**Display Context:**
- On profile pages: Shows user's content sorted by recency (existing behavior)
- On content detail pages: Shows author's content sorted by shared tags + recency (new behavior)

### Technical Implementation Details

**Data Flow:**
1. Content detail page loads content data including tags and author ID
2. Backend API endpoint fetches related content using algorithm
3. Backend API endpoint fetches author's other content using sorting logic
4. Frontend renders both sections with responsive grid layout

**MongoDB Query Strategy:**
- Use aggregation pipeline for complex sorting and filtering
- Leverage existing indexes on tags array
- Add compound index: `{ tags: 1, author: 1, viewCount: 1, likeCount: 1 }`
- Limit query results to 6 items (frontend handles responsive display)

**Engagement Calculation:**
- Formula: `engagementScore = (viewCount * 1) + (likeCount * 3)`
- Calculate in aggregation pipeline for efficient sorting
- Use MongoDB computed field or aggregation expression

**API Endpoints Needed:**
1. `GET /api/content/[id]/related` - Fetch related content
2. `GET /api/content/author/[authorId]?currentContentId=[id]` - Fetch author's content with context-aware sorting

### Reusability Opportunities

**Existing Components to Reuse:**
- Content card component from Explore page
- Responsive grid layout patterns
- Loading skeleton components
- Error boundary components
- Empty state components

**Existing Backend Patterns to Reference:**
- Content fetching and filtering from Explore API
- User content queries from Profile API
- Engagement metrics aggregation from Feature #7
- Tag-based filtering logic

**Shared Utilities:**
- Responsive breakpoint hooks
- Card rendering logic
- Image optimization patterns

### Scope Boundaries

**In Scope:**
- Related content algorithm based on tags + author + engagement
- Display of 4-6 related items on content detail pages
- MongoDB compound index optimization for tag-based queries
- "More from this author" section on content detail pages with context-aware sorting
- "More from this author" section on profile pages (existing, may need adjustment)
- Responsive grid display matching Explore page design
- Fallback to latest content of same type when no shared tags
- Minimum 1 shared tag threshold for related content

**Out of Scope:**
- "See More" links to expanded related content views
- Carousel or slider UI patterns
- Infinite scroll for related content
- Machine learning or complex recommendation algorithms
- Pre-computed relationships or caching (deferred to future optimization)
- User preference-based recommendations
- Collaborative filtering ("users who viewed this also viewed...")
- A/B testing of recommendation algorithms
- Analytics tracking for recommendation click-through rates (covered in future Feature #11)

### Technical Considerations

**Database Indexing:**
- Add compound index: `db.contents.createIndex({ tags: 1, author: 1, viewCount: -1, likeCount: -1 })`
- Existing indexes on individual fields should remain
- Monitor index performance with MongoDB Atlas metrics

**Performance:**
- Real-time calculation acceptable for current scale (internal team tool)
- If performance degrades with larger datasets, consider:
  - Redis caching for frequently accessed related content
  - Pre-computation background jobs (deferred to future)

**Edge Cases:**
- Content with no tags: Show latest from same content type
- New content with zero engagement: Still appears in related if tags match
- Author with only one content item: "More from this author" shows empty state
- Tie-breaking when all ranking factors equal: Use `_id` for stable sort order

**Integration Points:**
- Content detail page component (existing)
- Profile page component (existing)
- Content API routes (new endpoints needed)
- Engagement metrics from database (already tracking views/likes)

**Technology Alignment:**
- MongoDB aggregation pipeline for complex queries
- React components with TypeScript
- Tailwind CSS for responsive grid layout
- Next.js App Router API routes for backend endpoints
- Mongoose ODM for database queries and population

**Responsive Behavior:**
- Desktop (>= 1024px): 6 items in grid
- Mobile (< 1024px): 4 items in grid
- Use Tailwind breakpoints: `grid-cols-2 lg:grid-cols-3` pattern
- Match existing Explore page responsive patterns

**Algorithm Summary (Final Specification):**

```
RELATED CONTENT ALGORITHM:

1. Filter content where:
   - Content ID != current content ID (exclude self)
   - At least 1 shared tag with current content

2. Calculate for each item:
   - sharedTagCount = count of tags in common
   - isSameAuthor = boolean (author ID matches current content)
   - engagementScore = (viewCount * 1) + (likeCount * 3)

3. Sort by:
   - sharedTagCount DESC (primary)
   - isSameAuthor DESC (secondary, true before false)
   - engagementScore DESC (tertiary)
   - _id ASC (stable tie-breaker)

4. Limit to 6 items

5. Fallback if results empty:
   - Fetch latest 6 items of same content type
   - Sort by submittedAt DESC
```

```
MORE FROM THIS AUTHOR ALGORITHM (Content Detail Page):

1. Filter content where:
   - Author ID = current content's author ID
   - Include current content item (no exclusion)

2. Calculate for each item:
   - sharedTagCount = count of tags in common with current content
   - recencyTimestamp = submittedAt date

3. Sort by:
   - sharedTagCount DESC (primary)
   - recencyTimestamp DESC (secondary, newest first)
   - _id ASC (stable tie-breaker)

4. Limit to 6 items
```

```
MORE FROM THIS AUTHOR ALGORITHM (Profile Page):

1. Filter content where:
   - Author ID = profile owner's ID

2. Sort by:
   - submittedAt DESC (most recent first)
   - _id ASC (stable tie-breaker)

3. Limit to 6 items (new limit, may differ from current implementation)
```

**Engagement Metric Calculation:**
- Formula: `engagementScore = (viewCount * 1) + (likeCount * 3)`
- Weighting rationale: Likes indicate stronger engagement than passive views
- 3x multiplier ensures likes have meaningful impact on ranking
- Calculation performed in MongoDB aggregation pipeline using `$add` and `$multiply` operators
