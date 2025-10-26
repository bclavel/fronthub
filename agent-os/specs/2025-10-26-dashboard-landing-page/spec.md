# Specification: Dashboard Landing Page

## Goal
Create an engaging landing page that serves as the homepage for FrontHub, showcasing the latest and most popular content to authenticated users, while encouraging unauthenticated visitors to sign up. The page should provide quick access to content browsing and submission features.

## User Stories
- As an authenticated content consumer, I want to see the latest and most popular content on the homepage so that I can quickly find interesting resources
- As an authenticated content creator, I want a prominent "Submit Content" button so that I can easily share new resources
- As an unauthenticated visitor, I want to see what the platform offers through the hero section so that I can decide if I want to sign up
- As any user, I want to navigate to detailed views and full content listings so that I can explore more deeply

## Core Requirements

### Functional Requirements

**For Authenticated Users:**
- Hero section with compelling headline, description, static visual, and "Submit Content" CTA button
- Latest Content section displaying 6 most recently published items in a responsive grid
- Popular Content section displaying 4 most popular items (based on weighted engagement score)
- Each content card shows: thumbnail/icon, title, truncated description, author name, publish date, and engagement metrics (views/likes)
- "Explore More" links at the bottom of both content sections leading to `/explore`
- Loading states while content is being fetched
- Empty states when no content is available with helpful messages and CTAs

**For Unauthenticated Users:**
- Hero section (same as authenticated)
- Authentication prompt replacing both Latest and Popular content sections
- No content sections visible until authentication

**Content Filtering:**
- Display all content types (presentation, pdf, link) mixed together
- Show only published, active content
- Exclude drafts and archived items
- Latest Content: no date limit (show 6 truly latest items regardless of age)
- Popular Content: limit to last 1 year, calculated with formula `(viewCount * 1) + (likeCount * 3) + (downloadCount * 2)`

### Non-Functional Requirements
- Responsive design: 1 column (mobile), 2 columns (tablet), 3 columns (desktop) for Latest Content grid
- Responsive design: 1 column (mobile), 2 columns (tablet/desktop) for Popular Content grid
- Page metadata with proper title, description, and Open Graph tags for social sharing
- Fast initial page load with server-side rendering
- Accessible to screen readers and keyboard navigation
- Support for light and dark modes

## Visual Design

### Layout Structure

**Hero Section:**
- Headline: "Discover and Share Amazing Content" (or similar emphasizing both discovery and contribution)
- Supporting description explaining the platform's value proposition
- Static hero image (placeholder path for now: `/images/hero-placeholder.jpg`)
- Prominent "Submit Content" CTA button (primary variant)

**Latest Content Section:**
- Section heading: "Latest Content"
- Responsive grid layout (1/2/3 columns)
- Content cards with consistent styling
- "Explore More" link button at bottom

**Popular Content Section:**
- Section heading: "Popular Content"
- Responsive grid layout (1/2/2 columns)
- Content cards with consistent styling (same as Latest)
- "Explore More" link button at bottom

**Authentication Prompt (Unauthenticated Only):**
- Clear messaging encouraging signup
- Sign In and Sign Up CTA buttons
- Brief explanation of benefits

### Responsive Breakpoints
- Mobile: < 640px (1 column)
- Tablet: 640px - 1023px (2 columns)
- Desktop: >= 1024px (3 columns for Latest, 2 columns for Popular)

## Reusable Components

### Existing Code to Leverage

**UI Components (from `/src/components/ui/`):**
- `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` - for content cards and sections
- `Button` - for CTAs (Submit Content, Explore More, Sign In, Sign Up)
- `Badge` - for displaying tags on content cards
- `Avatar` - for author display on content cards

**Icons (from `lucide-react`):**
- `FileText`, `Presentation`, `Link` - content type indicators (already used in content detail page)
- Additional icons for engagement metrics (Eye for views, Heart for likes)

**Layout Patterns:**
- Container with max-width and responsive padding (pattern from existing pages)
- Multi-line Tailwind CSS formatting for responsive classes
- Dark mode support with `dark:` variants

**Authentication:**
- `getCurrentUser()` from `/src/lib/auth/session.ts` - for server-side authentication check
- NextAuth session handling pattern

**Data Models:**
- `Content` model from `/src/lib/models/Content.ts` with fields: title, description, type, tags, submittedAt, author, viewCount, likeCount, downloadCount
- Mongoose for database queries

### New Components Required

**ContentCard Component:**
- Reusable card for displaying content items
- Props: content object with all metadata
- Displays: type icon, title (truncated), description (truncated), author, date, engagement metrics
- Links to `/content/[id]` detail page
- Not in codebase yet - needs to be created

**HeroSection Component:**
- Hero presentation with headline, description, image, and CTA
- Server component (static content)
- Not in codebase yet - needs to be created

**AuthPrompt Component:**
- Encourages unauthenticated users to sign up
- Client component for interactivity
- Links to `/auth/signin` and `/auth/signup`
- Not in codebase yet - needs to be created

**EmptyState Component:**
- Displays when no content is available
- Shows helpful message and CTA
- Not in codebase yet - needs to be created

## Technical Approach

### Database

**Models:**
- Use existing `Content` model (`/src/lib/models/Content.ts`)
- Use existing `User` model (`/src/lib/models/User.ts`)

**Queries:**

*Latest Content:*
```typescript
// Query for 6 most recent published content items
await Content.find({ status: { $ne: 'archived' } })
  .sort({ submittedAt: -1 })
  .limit(6)
  .populate('author', 'firstName lastName email')
  .lean()
```

*Popular Content:*
```typescript
// Calculate popularity score and filter by date
const oneYearAgo = new Date();
oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

await Content.aggregate([
  {
    $match: {
      submittedAt: { $gte: oneYearAgo },
      status: { $ne: 'archived' }
    }
  },
  {
    $addFields: {
      popularityScore: {
        $add: [
          { $multiply: ['$viewCount', 1] },
          { $multiply: ['$likeCount', 3] },
          { $multiply: ['$downloadCount', 2] }
        ]
      }
    }
  },
  { $sort: { popularityScore: -1 } },
  { $limit: 4 },
  {
    $lookup: {
      from: 'users',
      localField: 'author',
      foreignField: '_id',
      as: 'author'
    }
  },
  { $unwind: '$author' }
])
```

### API

**Existing Endpoints to Use:**
- No new API endpoints needed - data fetching happens server-side in the page component

**Data Fetching Pattern:**
- Server Component with direct database queries (Next.js App Router pattern)
- Use `await connectDB()` before queries
- Transform MongoDB documents to plain objects with `.lean()` or manual transformation
- Handle errors gracefully with try/catch

### Frontend

**Page Structure (`/src/app/page.tsx`):**
- Server Component for initial render
- Check authentication with `getCurrentUser()`
- Fetch latest and popular content server-side
- Conditionally render content sections vs authentication prompt
- Pass data to client components as props

**Component Hierarchy:**
```
DashboardPage (Server Component)
├── HeroSection (Server Component)
├── If authenticated:
│   ├── Latest Content Section
│   │   ├── ContentCard (repeated, links to /content/[id])
│   │   └── "Explore More" Button (links to /explore)
│   └── Popular Content Section
│       ├── ContentCard (repeated, links to /content/[id])
│       └── "Explore More" Button (links to /explore)
└── If unauthenticated:
    └── AuthPrompt (Client Component)
```

**Styling:**
- Use Tailwind CSS with multi-line responsive formatting
- Follow existing component styling patterns (container, spacing, typography)
- Ensure dark mode support with `dark:` variants
- Apply mobile-first responsive design
- Use consistent spacing: `space-y-4 sm:space-y-6 lg:space-y-8` pattern

**Content Card Truncation:**
- Title: max 2 lines with ellipsis
- Description: max 3 lines with ellipsis
- Use Tailwind's `line-clamp` utility classes

### Testing

**Unit Tests:**
- Test data fetching functions (latest content query, popular content query)
- Test content card rendering with different content types
- Test popularity score calculation logic
- Test empty state rendering

**Integration Tests:**
- Test authenticated vs unauthenticated page rendering
- Test navigation from cards to detail pages
- Test "Explore More" navigation to `/explore` page

**Accessibility Tests:**
- Verify keyboard navigation works for all interactive elements
- Test screen reader announcements for dynamic content
- Verify ARIA labels for icons and buttons
- Check color contrast ratios

## Out of Scope

The following features are explicitly excluded from this initial version:
- User recommendations based on preferences or history
- Trending tags or tag clouds
- Activity feed showing recent platform activity
- Category filters on the dashboard
- Featured announcements or banners
- Dynamic hero visual based on featured content (future enhancement)
- Pagination on the dashboard (full browsing available on `/explore` page)
- Search functionality on dashboard
- Personalized content sorting
- Content filtering by type on dashboard

## Success Criteria

- Authenticated users can view latest and popular content in responsive grids
- Unauthenticated users see hero section and authentication prompt
- All content cards link correctly to `/content/[id]` detail pages
- "Explore More" links navigate to `/explore` page
- "Submit Content" button navigates to `/submit` page
- Page loads in under 2 seconds with server-side rendering
- All content cards display correctly with proper truncation
- Empty states appear when no content is available
- Page is fully responsive across mobile, tablet, and desktop
- Page passes WCAG 2.1 AA accessibility standards
- Popularity calculation correctly weights engagement metrics
- Only published, non-archived content is displayed
- Popular content correctly filters to last 1 year
- Latest content shows most recent items regardless of age
