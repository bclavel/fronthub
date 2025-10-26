# Task Breakdown: Dashboard Landing Page

## Overview
Total Tasks: 4 Task Groups
Assigned roles: ui-designer, testing-engineer

## Task List

### Frontend Components Layer

#### Task Group 1: Reusable Content Components
**Assigned implementer:** ui-designer
**Dependencies:** None

- [x] 1.0 Complete reusable content display components
  - [x] 1.1 Write 2-8 focused tests for ContentCard component
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors: rendering with different content types, link navigation, text truncation
    - Skip exhaustive coverage of all props combinations
  - [x] 1.2 Create ContentCard component (`/src/components/ContentCard.tsx`)
    - Reusable card for displaying content items in grids
    - Props interface: `{ content: IContent }`
    - Display elements:
      - Content type icon (Presentation, FileText, or Link from lucide-react)
      - Title with 2-line truncation using `line-clamp-2`
      - Description with 3-line truncation using `line-clamp-3`
      - Author name (firstName + lastName from populated author)
      - Formatted publish date (submittedAt)
      - Engagement metrics: viewCount (Eye icon) and likeCount (Heart icon)
    - Wrap entire card in Link component to `/content/[id]`
    - Use existing UI components: Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Avatar
    - Follow multi-line Tailwind CSS formatting from `/src/app/content/[id]/page.tsx`
    - Implement dark mode support with `dark:` variants
    - Reference pattern from: `/src/app/content/[id]/page.tsx` (lines 44-68 for icon logic, lines 61-67 for date formatting)
  - [x] 1.3 Create EmptyState component (`/src/components/EmptyState.tsx`)
    - Display when no content is available
    - Props interface: `{ title: string; description: string; actionLabel?: string; actionHref?: string; icon?: React.ReactNode }`
    - Show centered message with icon, title, description, and optional CTA button
    - Use existing UI components: Card, CardHeader, CardTitle, CardDescription, CardContent, Button
    - Follow responsive pattern from content detail page
    - Support dark mode
  - [x] 1.4 Ensure component tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify ContentCard renders correctly with different content types
    - Verify text truncation works properly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- ContentCard displays all required metadata with proper truncation
- ContentCard links correctly to content detail pages
- EmptyState component displays helpful messages
- Both components support dark mode
- Components follow existing Tailwind CSS formatting patterns

---

#### Task Group 2: Hero and Authentication Components
**Assigned implementer:** ui-designer
**Dependencies:** None

- [x] 2.0 Complete hero section and authentication prompt components
  - [x] 2.1 Write 2-8 focused tests for HeroSection and AuthPrompt components
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors: hero rendering, button presence, auth prompt CTA links
    - Skip exhaustive coverage of all visual variants
  - [x] 2.2 Create HeroSection component (`/src/components/HeroSection.tsx`)
    - Server component (no 'use client' directive)
    - Props interface: `{ isAuthenticated: boolean }`
    - Display elements:
      - Headline: "Discover and Share Amazing Content"
      - Supporting description emphasizing discovery and contribution
      - Static hero image placeholder: `/images/hero-placeholder.jpg` (use next/image)
      - Primary CTA "Submit Content" button (only if authenticated) linking to `/submit`
    - Use existing UI components: Button
    - Follow container and spacing patterns from `/src/app/page.tsx` (lines 22-34)
    - Implement responsive layout: stacked on mobile, side-by-side text/image on tablet+
    - Support dark mode with appropriate text colors
  - [x] 2.3 Create AuthPrompt component (`/src/components/AuthPrompt.tsx`)
    - Client component ('use client' directive required for interactivity)
    - No props needed
    - Display elements:
      - Centered card with encouraging message: "Join FrontHub to discover and share amazing content"
      - Brief benefits description
      - Two CTA buttons: "Sign In" (secondary) linking to `/auth/signin` and "Sign Up" (primary) linking to `/auth/signup`
    - Use existing UI components: Card, CardHeader, CardTitle, CardDescription, CardContent, Button
    - Follow card pattern from content detail page
    - Support dark mode
  - [x] 2.4 Ensure hero and auth component tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify HeroSection renders with correct CTAs based on auth state
    - Verify AuthPrompt has correct navigation links
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- HeroSection displays compelling headline and description
- Submit Content button appears only for authenticated users
- AuthPrompt displays clear messaging and CTA buttons
- Both components support dark mode
- Components follow existing layout and spacing patterns

---

#### Task Group 3: Dashboard Page Integration
**Assigned implementer:** ui-designer
**Dependencies:** Task Groups 1 and 2

- [x] 3.0 Complete dashboard landing page with data fetching and layout
  - [x] 3.1 Write 2-8 focused tests for dashboard page data fetching
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors: latest content query, popular content query, auth-based rendering
    - Skip exhaustive coverage of all data scenarios
  - [x] 3.2 Create data fetching utilities (`/src/lib/utils/dashboard.ts`)
    - Create `getLatestContent()` async function:
      - Import: `connectDB` from `/src/lib/db/mongodb.ts`, `Content` model from `/src/lib/models/Content.ts`
      - Connect to database with `await connectDB()`
      - Query: `Content.find({ status: { $ne: 'archived' } }).sort({ submittedAt: -1 }).limit(6).populate('author', 'firstName lastName email').lean()`
      - Transform MongoDB documents to plain objects with string IDs
      - Return array of content items
      - Wrap in try/catch, return empty array on error
    - Create `getPopularContent()` async function:
      - Import same dependencies as above
      - Connect to database with `await connectDB()`
      - Calculate date one year ago: `const oneYearAgo = new Date(); oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);`
      - Use aggregation pipeline from spec (lines 155-184) to calculate popularity score
      - Formula: `(viewCount * 1) + (likeCount * 3) + (downloadCount * 2)`
      - Transform results to plain objects with string IDs
      - Return array of content items
      - Wrap in try/catch, return empty array on error
    - Reference pattern from: `/src/app/api/content/[id]/route.ts` for database connection and error handling
  - [x] 3.3 Update main dashboard page (`/src/app/page.tsx`)
    - Import components: HeroSection, ContentCard, EmptyState, AuthPrompt
    - Import utilities: `getCurrentUser` from `/src/lib/auth/session.ts`, `getLatestContent`, `getPopularContent` from `/src/lib/utils/dashboard.ts`
    - Import UI components: Button from `/src/components/ui/button.tsx`
    - Server component (default, no 'use client')
    - Async function to check authentication and fetch data server-side:
      - Call `getCurrentUser()` to get user session
      - If authenticated, fetch both `getLatestContent()` and `getPopularContent()` in parallel
      - Pass data to components as props
    - Replace existing placeholder content (lines 10-36) with new layout:
      - HeroSection (pass isAuthenticated boolean)
      - If authenticated:
        - Latest Content section with heading "Latest Content"
        - Responsive grid (1/2/3 columns): `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6`
        - Map over latest content to render ContentCard components
        - Show EmptyState if no latest content
        - "Explore More" Button linking to `/explore` (use Link from next/link)
        - Popular Content section with heading "Popular Content"
        - Responsive grid (1/2/2 columns): `grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6`
        - Map over popular content to render ContentCard components
        - Show EmptyState if no popular content
        - "Explore More" Button linking to `/explore`
      - If not authenticated:
        - AuthPrompt component
    - Use container pattern: `container mx-auto px-4 py-8 sm:px-6 lg:px-8`
    - Use section spacing: `space-y-6 sm:space-y-8 lg:space-y-12`
    - Follow multi-line Tailwind CSS formatting from existing pages
    - Support dark mode throughout
  - [x] 3.4 Add page metadata (`/src/app/page.tsx`)
    - Export `metadata` object with:
      - title: "FrontHub - Discover and Share Amazing Content"
      - description: "Browse the latest and most popular presentations, PDFs, and resources shared by the FrontHub community"
      - openGraph: { title, description, type: 'website' }
    - Reference pattern from: other pages with metadata exports
  - [x] 3.5 Ensure dashboard page tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify latest content query returns correct results
    - Verify popular content calculation works properly
    - Verify page renders correctly for authenticated vs unauthenticated users
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- Dashboard page fetches latest and popular content server-side
- Authenticated users see hero section with both content sections
- Unauthenticated users see hero section and authentication prompt
- Content grids are responsive (1/2/3 and 1/2/2 columns)
- Empty states display when no content is available
- "Explore More" buttons link to `/explore` page
- Page metadata is properly configured
- Page supports dark mode throughout
- Popularity calculation uses correct weighted formula

---

### Testing & Quality Assurance

#### Task Group 4: Test Review & Gap Analysis
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-3

- [x] 4.0 Review existing tests and fill critical gaps only
  - [x] 4.1 Review tests from Task Groups 1-3
    - Review the 2-8 tests written by ui-designer for ContentCard and EmptyState (Task 1.1)
    - Review the 2-8 tests written by ui-designer for HeroSection and AuthPrompt (Task 2.1)
    - Review the 2-8 tests written by ui-designer for dashboard data fetching (Task 3.1)
    - Total existing tests: approximately 6-24 tests
  - [x] 4.2 Analyze test coverage gaps for THIS feature only
    - Identify critical user workflows that lack test coverage:
      - End-to-end navigation from dashboard to content detail pages
      - Content card click handling and routing
      - Proper rendering of engagement metrics (views, likes)
      - Date formatting consistency
      - Empty state handling when database returns no results
      - Popular content date filtering (only last 1 year)
      - Content status filtering (exclude archived items)
    - Focus ONLY on gaps related to this spec's dashboard feature requirements
    - Do NOT assess entire application test coverage
    - Prioritize integration tests over additional unit tests
  - [x] 4.3 Write up to 10 additional strategic tests maximum
    - Add maximum of 10 new tests to fill identified critical gaps:
      - Integration test: authenticated user sees content sections (test in `/src/app/__tests__/page.test.tsx`)
      - Integration test: unauthenticated user sees auth prompt instead of content
      - Integration test: latest content displays correctly ordered by date
      - Integration test: popular content calculation respects date filter (last 1 year)
      - Integration test: archived content is excluded from both sections
      - Component test: ContentCard formats engagement metrics correctly
      - Component test: ContentCard truncates long titles and descriptions
      - Component test: empty states display when no content exists
      - Utility test: getLatestContent handles database errors gracefully
      - Utility test: getPopularContent aggregation pipeline calculates correct scores
    - Do NOT write comprehensive coverage for all scenarios
    - Use React Testing Library for component tests
    - Use Jest for utility function tests
    - Mock database calls with Jest mocks
    - Reference testing patterns from: `/src/app/submit/__tests__/page.test.tsx` and `/src/components/__tests__/FileUpload.test.tsx`
  - [x] 4.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's feature:
      - ContentCard component tests
      - EmptyState component tests
      - HeroSection component tests
      - AuthPrompt component tests
      - Dashboard page tests (page.test.tsx)
      - Dashboard utility tests (dashboard.test.ts)
    - Expected total: approximately 16-34 tests maximum
    - Do NOT run the entire application test suite
    - Verify critical workflows pass
    - Command: `pnpm test -- --testPathPattern="(ContentCard|EmptyState|HeroSection|AuthPrompt|page.test|dashboard.test)"`

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 16-34 tests total)
- Critical user workflows for dashboard feature are covered:
  - Viewing latest and popular content as authenticated user
  - Seeing authentication prompt as unauthenticated user
  - Navigating from content cards to detail pages
  - Proper content filtering (no archived items)
  - Correct popularity calculation and date filtering
- No more than 10 additional tests added by testing-engineer
- Testing focused exclusively on this spec's dashboard landing page feature
- All tests use proper mocking for database calls
- Tests follow React Testing Library and Jest best practices

---

## Execution Order

Recommended implementation sequence:
1. **Frontend Components Layer - Part 1** (Task Group 1) - Create reusable content display components
2. **Frontend Components Layer - Part 2** (Task Group 2) - Create hero and authentication components (can run in parallel with Task Group 1)
3. **Frontend Integration** (Task Group 3) - Integrate all components into dashboard page with data fetching
4. **Testing & Quality Assurance** (Task Group 4) - Review tests and fill critical gaps

## Technical Notes

### Reusable Components to Leverage
- **From `/src/components/ui/`:** Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge, Avatar
- **From `lucide-react`:** FileText, Presentation, Link (as LinkIcon), Eye, Heart icons
- **Existing patterns:** Multi-line Tailwind CSS formatting, dark mode support, responsive container layout

### New Components to Create
- **ContentCard** - Reusable card for content items (not in codebase yet)
- **EmptyState** - Empty state display component (not in codebase yet)
- **HeroSection** - Hero presentation with headline, description, image, and CTA (not in codebase yet)
- **AuthPrompt** - Authentication encouragement component (not in codebase yet)

### Database Models
- **Content** model exists at `/src/lib/models/Content.ts` with all required fields:
  - title, description, type, tags, submittedAt, author, viewCount, likeCount, downloadCount
  - Already has indexes on submittedAt for sorting
- **User** model exists at `/src/lib/models/User.ts` with firstName, lastName, email fields

### Data Fetching Strategy
- Server-side data fetching in page component (Next.js App Router pattern)
- Direct database queries using Mongoose (no API routes needed)
- Use `connectDB()` from `/src/lib/db/mongodb.ts` before queries
- Transform MongoDB documents to plain objects with `.lean()` and manual ID string conversion
- Handle errors gracefully with try/catch, return empty arrays on error

### Responsive Breakpoints
- **Mobile:** < 640px (1 column for both grids)
- **Tablet:** 640px - 1023px (2 columns for both grids)
- **Desktop:** >= 1024px (3 columns for Latest Content, 2 columns for Popular Content)

### Content Filtering Rules
- Exclude archived items: `status: { $ne: 'archived' }`
- Latest Content: 6 most recent, no date limit, sorted by submittedAt descending
- Popular Content: 4 items, limited to last 1 year, sorted by calculated popularity score descending

### Popularity Calculation Formula
```typescript
popularityScore = (viewCount * 1) + (likeCount * 3) + (downloadCount * 2)
```

### Text Truncation
- Title: 2 lines maximum using Tailwind's `line-clamp-2`
- Description: 3 lines maximum using Tailwind's `line-clamp-3`

### Navigation Routes
- Content detail: `/content/[id]`
- Content browsing: `/explore`
- Content submission: `/submit`
- Sign in: `/auth/signin`
- Sign up: `/auth/signup`

### File Structure
```
/src/app/page.tsx (update existing)
/src/components/ContentCard.tsx (new)
/src/components/EmptyState.tsx (new)
/src/components/HeroSection.tsx (new)
/src/components/AuthPrompt.tsx (new)
/src/lib/utils/dashboard.ts (new)
/src/app/__tests__/page.test.tsx (update or create)
/src/components/__tests__/ContentCard.test.tsx (new)
/src/components/__tests__/EmptyState.test.tsx (new)
/src/components/__tests__/HeroSection.test.tsx (new)
/src/components/__tests__/AuthPrompt.test.tsx (new)
/src/lib/utils/__tests__/dashboard.test.ts (new)
```

## Standards Compliance

This tasks breakdown has been created in alignment with:
- **Tech Stack:** Next.js with App Router, TypeScript, React, Tailwind CSS, MongoDB with Mongoose, NextAuth.js
- **Component Patterns:** Server Components by default, 'use client' only when necessary, functional components, single responsibility
- **Styling:** Multi-line Tailwind CSS formatting, dark mode support with `dark:` variants, mobile-first responsive design
- **Testing:** Minimal focused tests during development (2-8 per task group), strategic gap filling by testing-engineer (max 10 additional tests)
- **Data Fetching:** Server-side rendering with direct database queries, proper error handling
- **Code Quality:** Clear naming conventions, reusability, DRY principles, TypeScript typing
