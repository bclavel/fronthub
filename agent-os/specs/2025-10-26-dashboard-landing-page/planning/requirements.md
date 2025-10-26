# Spec Requirements: Dashboard Landing Page

## Initial Description
Create a landing page / dashboard that serves as the homepage for the content platform. This page should provide an overview of the latest and most popular content, along with quick actions for submitting new content.

**Key Elements:**
- Hero section with headline, description, and key visual
- Latest content section showing the 6 most recent items
- Popular content section showing the 4 most popular items (based on engagement)
- Quick action CTAs for content submission
- Responsive design optimized for all screen sizes

**Target Users:**
- Content creators looking to submit new content
- Content consumers browsing for interesting items
- Both authenticated and unauthenticated visitors

## Requirements Discussion

### First Round Questions

**Q1:** For the hero section, I assume you want a compelling headline like "Discover and Share Amazing Content" with a supporting description. Should we include a prominent "Submit Content" CTA button in the hero, or just highlight browsing?

**Answer:** Yes, include a prominent "Submit Content" CTA button in the hero section. The headline and description should emphasize both discovering and contributing content.

**Q2:** For the "latest content" section, I'm assuming we show the 6 most recently published items in a responsive grid (1 column on mobile, 2 on tablet, 3 on desktop). Should each content card display: thumbnail/icon, title, brief description, author, publish date, and engagement metrics (views/likes)?

**Answer:** Yes, that's correct. Show all those elements on each card. Make sure descriptions are truncated appropriately for the card layout.

**Q3:** For "popular content," I assume we calculate popularity using a weighted formula like `(viewCount * 1) + (likeCount * 3) + (downloadCount * 2)`. Should we limit this to content from the last 30 days, 90 days, or all time? And how many items should we display - 4 items?

**Answer:** Yes, 4 items for popular content. Use the weighted formula you suggested, but limit to content from the last 1 year rather than 30/90 days.

**Q4:** I'm thinking we need these routes: `/` (dashboard/landing page), `/content/[id]` (detail view), `/explore` (full content listing), and `/submit` (submission form). Are there any other routes needed for this feature?

**Answer:** Those routes are perfect. No additional routes needed for this feature.

**Q5:** For unauthenticated users, should we show the same content with some CTAs encouraging signup, or should we hide certain sections and show a prominent authentication prompt?

**Answer:** Show the hero section but replace the content sections with an authentication prompt for unauthenticated users.

**Q6:** Should we include empty states for when there's no content yet (e.g., "No content available yet. Be the first to submit!")? And should there be loading states for the content sections?

**Answer:** Yes, include empty states with helpful messages and CTAs. Loading states would be good too.

**Q7:** For the content displayed, should we show all content types (articles, videos, downloads, etc.) mixed together, or filter by type? And should we exclude any content statuses like drafts or archived items?

**Answer:** Show all content types mixed together. Exclude drafts and archived items - only show published, active content.

**Q8:** I assume we need proper page metadata (title, description) and Open Graph tags for social sharing. Should the hero visual be dynamic based on featured content, or a static brand image?

**Answer:** Yes to metadata and OG tags. The hero visual should be static for now - we can make it dynamic in a future enhancement.

**Q9:** What should we explicitly exclude from this initial version? For example: user recommendations, trending tags, activity feed, category filters, featured announcements?

**Answer:** Exclude all of those: user recommendations, trending tags, activity feed, category filters, and announcements. Keep it focused on the core browsing experience.

### Existing Code to Reference

**Similar Features Identified:**
Based on user's response about similar features:

The user indicated they want to reuse existing component patterns from their codebase, but did not specify particular files or paths to reference. The spec-writer should look for:
- Existing content card components
- Grid/responsive layout patterns
- CTA button components
- Authentication prompt/modal components
- Empty state components
- Loading state components

No specific file paths were provided for reference.

### Follow-up Questions

**Follow-up 1:** For the hero section key visual, do you have a specific image in mind, or should we use a placeholder image path that can be updated later?

**Answer:** A placeholder for now (image path to be specified later)

**Follow-up 2:** When you say "replace the content sections with an authentication prompt" for unauthenticated users, do you mean they see: Hero section → Authentication prompt → Nothing else? Or Hero → Auth prompt → Content sections behind a blur/overlay?

**Answer:** Replace both "Latest Content" and "Popular Content" sections entirely (they see: Hero → Auth prompt)

**Follow-up 3:** For the "latest content" section, should there be any date limit (e.g., don't show items older than 6 months), or should we show the 6 truly latest items regardless of age?

**Answer:** Show truly latest items regardless of age.

**Follow-up 4:** Should there be an "Explore More" or "View All Content" CTA at the bottom of the content sections that links to `/explore`? If so, where exactly - after Latest Content section, after Popular Content section, or both?

**Answer:** At the bottom of both Latest Content and Popular Content sections.

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
No visuals to analyze.

## Requirements Summary

### Functional Requirements

**Page Structure (Authenticated Users):**
- Hero section with:
  - Compelling headline emphasizing discovery and contribution
  - Supporting description
  - Static key visual (placeholder image path for now)
  - Prominent "Submit Content" CTA button
- Latest Content section:
  - Display 6 most recently published items
  - Responsive grid layout: 1 column (mobile), 2 columns (tablet), 3 columns (desktop)
  - No date limit - show truly latest items regardless of age
  - "Explore More" CTA at bottom linking to `/explore`
- Popular Content section:
  - Display 4 most popular items
  - Popularity calculated using weighted formula: `(viewCount * 1) + (likeCount * 3) + (downloadCount * 2)`
  - Limited to content from last 1 year
  - "Explore More" CTA at bottom linking to `/explore`

**Page Structure (Unauthenticated Users):**
- Hero section (same as authenticated)
- Authentication prompt (replaces both Latest and Popular content sections entirely)
- No content sections visible until authenticated

**Content Card Display:**
Each content card must show:
- Thumbnail or icon
- Title
- Brief description (truncated appropriately for card layout)
- Author name
- Publish date
- Engagement metrics (views/likes)

**Content Filtering:**
- Show all content types mixed together (articles, videos, downloads, etc.)
- Exclude drafts and archived items
- Only show published, active content

**Routes Required:**
- `/` - Dashboard/landing page
- `/content/[id]` - Content detail view
- `/explore` - Full content listing page
- `/submit` - Content submission form

**UI States:**
- Empty states with helpful messages and CTAs (e.g., "No content available yet. Be the first to submit!")
- Loading states for content sections
- Responsive design optimized for mobile, tablet, and desktop

**Page Metadata:**
- Proper page title and description
- Open Graph tags for social sharing

### Reusability Opportunities

The user indicated they want to reuse existing component patterns. The spec-writer should investigate and potentially reuse:
- Existing content card components
- Grid/responsive layout patterns already in use
- CTA button components
- Authentication prompt/modal components
- Empty state components
- Loading state components

No specific file paths were provided, so the spec-writer should explore the codebase for similar patterns.

### Scope Boundaries

**In Scope:**
- Hero section with static visual and primary CTA
- Latest content section (6 items, no date limit)
- Popular content section (4 items, last 1 year, weighted formula)
- Different views for authenticated vs unauthenticated users
- Content cards with full metadata display
- "Explore More" CTAs on both content sections
- Empty and loading states
- Responsive design
- Page metadata and OG tags
- Four main routes: `/`, `/content/[id]`, `/explore`, `/submit`

**Out of Scope:**
- User recommendations
- Trending tags
- Activity feed
- Category filters
- Featured announcements
- Dynamic hero visual based on featured content (future enhancement)
- Content filtering by type on dashboard
- Pagination on dashboard (links to `/explore` for full browsing)

### Technical Considerations

**Weighted Popularity Formula:**
```
popularity_score = (viewCount * 1) + (likeCount * 3) + (downloadCount * 2)
```

**Date Filtering:**
- Latest content: No date limit
- Popular content: Last 1 year from current date

**Responsive Breakpoints:**
- Mobile: 1 column grid
- Tablet: 2 column grid
- Desktop: 3 column grid

**Authentication State Handling:**
- System must detect authentication status
- Conditionally render content sections vs authentication prompt
- Hero section visible to all users

**Content Status Filtering:**
- Include: Published, active content only
- Exclude: Drafts, archived items

**Image Handling:**
- Hero visual: Static placeholder path (to be updated later)
- Content thumbnails: Display thumbnail or fallback icon

### Similar Code Patterns to Follow

The spec-writer should explore the codebase to identify and follow existing patterns for:
- Component structure and naming conventions
- Responsive grid implementations
- Content card layouts
- CTA button styling and behavior
- Authentication checks and conditional rendering
- Empty state messaging
- Loading state implementations
- Route structure and navigation
