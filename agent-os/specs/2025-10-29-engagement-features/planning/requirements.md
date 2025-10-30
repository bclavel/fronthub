# Spec Requirements: Engagement Features

## Initial Description
Add like/unlike functionality with user tracking to prevent duplicate likes, implement threaded comment system with create/read/delete operations, display engagement stats (views, likes, comment count) on detail pages, and update popular content rankings based on engagement metrics.

## Product Context

### Product Mission
FrontHub is a centralized knowledge platform for Ekino's Front-End developers to share, explore, and reuse internal learning resources. The product provides a searchable hub where presentations, demos, and training materials are preserved and easily accessible to the entire team.

### Roadmap Position
This is Feature #7 in the roadmap, following the completion of:
- Feature #1: Authentication & User Management (completed)
- Feature #2: Content Submission System (completed)
- Feature #3: Dashboard Landing Page (completed)
- Feature #4: Content Detail Page (completed)
- Feature #5: Explore & Discovery System (completed)
- Feature #6: User Profiles & Content Management (in progress)

The engagement features build upon the existing content detail pages and will inform the upcoming Feature #8 (Related Content & Recommendations) which will use engagement metrics for algorithmic suggestions.

### Tech Stack Context
- Framework: Next.js with App Router
- Language: TypeScript
- Database: MongoDB with Mongoose ODM
- UI Components: shadcn/ui with Tailwind CSS
- Form Handling: React Hook Form with Zod validation
- Authentication: NextAuth.js with JWT sessions
- Icons: Lucide React

## User Confirmation: Reuse Existing Patterns

The user has confirmed to reuse logic, patterns, code style, and layout from existing components where they exist in the codebase.

## Requirements Discussion

Since the user requested to proceed directly with identifying existing patterns to reuse, no clarifying Q&A session was conducted. The focus is on documenting existing code patterns relevant to engagement features.

## Existing Code to Reference

### Similar Features Identified

Based on codebase exploration, the following existing patterns are highly relevant to the engagement features:

#### 1. Database Models with User Associations

**Content Model** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/models/Content.ts`):
- Already includes engagement fields: `viewCount`, `likeCount`, `likedBy` (array of user ObjectIds), `downloadCount`
- Pattern: User tracking via ObjectId arrays to prevent duplicates
- Pattern: Default values (0) and validation (min: 0)
- Pattern: Indexes on engagement fields for performance
- Pattern: Author field as ObjectId reference to User model

**User Model** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/models/User.ts`):
- Pattern: Using Mongoose Schema with timestamps
- Pattern: ObjectId references for relationships
- Pattern: Pre-save middleware for data processing

**To Create**: Comment model (new) following same patterns with:
- contentId reference to Content
- author reference to User
- parentId reference to Comment (for threading)
- Timestamps for createdAt/updatedAt

#### 2. API Routes with Authentication

**View Count Increment** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/view/route.ts`):
- Pattern: Authentication check using `getServerSession(authOptions)`
- Pattern: MongoDB ObjectId validation
- Pattern: Atomic updates using `$inc` operator
- Pattern: Error handling for CastError and generic errors
- Pattern: Response format with `success` and `error` fields
- Can reuse: Same atomic increment pattern for like/unlike

**Download Route** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/download/route.ts`):
- Pattern: Protected route with authentication
- Pattern: Atomic increment with `$inc` operator
- Pattern: Error responses with appropriate status codes
- Can reuse: Authentication and increment patterns

**Content Submission** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/submit/route.ts`):
- Pattern: Form data parsing and validation
- Pattern: Database connection via `connectDB()`
- Pattern: Creating and saving Mongoose documents
- Pattern: Response with created document metadata
- Can reuse: Form submission patterns for creating comments

**Content GET/DELETE** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/route.ts`):
- Pattern: Authentication and ownership verification for DELETE
- Pattern: Population of related documents (author)
- Pattern: Error handling and status codes
- Can reuse: Ownership verification for comment deletion

#### 3. UI Components for Interactive Buttons

**Button Component** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/button.tsx`):
- Pattern: Class variance authority (cva) for variants
- Pattern: Variants: default, destructive, outline, secondary, ghost, link
- Pattern: Sizes: default, sm, lg, icon
- Pattern: Focus-visible ring for accessibility
- Pattern: Disabled states with pointer-events-none
- Can reuse: Icon size variant for like button

**ContentActionButtons** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ContentActionButtons.tsx`):
- Pattern: Client component with useState for modal state
- Pattern: Conditional rendering based on ownership
- Pattern: Icon buttons with labels (hidden on small screens)
- Pattern: Gap-2 spacing for button groups
- Can reuse: Button group layout and ownership checks

**ContentMetadataSidebar** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ContentMetadataSidebar.tsx`):
- Pattern: Client component with async fetch in event handlers
- Pattern: Loading states with isLoading boolean
- Pattern: Error handling in try/catch blocks
- Pattern: Display of engagement stats (views, likes, downloads) in grid
- Pattern: Icon usage from Lucide (Eye, Heart, Download)
- Pattern: Responsive classes for mobile/desktop
- Pattern: Card layout for metadata sections
- Can reuse: Engagement metrics grid layout, icon patterns, loading states

#### 4. Forms and User Input

**Form Component** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/form.tsx`):
- Pattern: React Hook Form integration with FormProvider
- Pattern: Field validation and error display
- Pattern: FormItem, FormLabel, FormControl, FormMessage structure
- Pattern: ARIA attributes for accessibility
- Can reuse: Form structure for comment creation

**Textarea Component** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/textarea.tsx`):
- Pattern: Consistent styling with border-input, focus-visible ring
- Pattern: Placeholder text with muted-foreground color
- Pattern: Disabled states
- Can reuse: For comment text input

#### 5. Modal/Dialog Patterns

**DeleteConfirmationModal** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/DeleteConfirmationModal.tsx`):
- Pattern: Client component with open/close state management
- Pattern: Loading state during async operations (isDeleting)
- Pattern: Error display within modal
- Pattern: Dialog component from shadcn/ui
- Pattern: DialogHeader, DialogTitle, DialogDescription, DialogFooter
- Pattern: AlertTriangle icon for destructive actions
- Pattern: Disabled buttons during loading
- Pattern: Router.refresh() after successful deletion
- Can reuse: Entire pattern for comment deletion confirmation

**Dialog Component** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/dialog.tsx`):
- Pattern: Radix UI Dialog primitive
- Pattern: Modal overlay with backdrop
- Pattern: Focus trap and ESC to close
- Can reuse: For comment forms or confirmation dialogs

#### 6. Content Cards/Lists with Stats

**ContentMetadataSidebar** (engagement section):
- Pattern: Grid of 3 columns for engagement metrics
- Pattern: Icon + number + label structure
- Pattern: Muted background for metric cards
- Pattern: Responsive text sizing (text-xl sm:text-2xl)
- Can reuse: Display pattern for like count, view count, comment count

#### 7. Content Detail Page Structure

**Content Detail Page** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/content/[id]/page.tsx`):
- Pattern: Server component with async data fetching
- Pattern: Suspense wrapper with loading fallback
- Pattern: EmptyState component for not found
- Pattern: Two-column grid layout (lg:grid-cols-12)
- Pattern: Container with responsive padding and max-width
- Pattern: Silent non-blocking operations (incrementViewCount)
- Can add: Like button in metadata sidebar, comments section below viewer

## Visual Assets

### Files Provided:
No visual assets were provided in the `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/specs/2025-10-29-engagement-features/planning/visuals/` folder.

### Visual Insights:
No visual assets to analyze. Implementation should follow existing FrontHub design patterns:
- shadcn/ui component library styling
- Tailwind CSS responsive classes
- Lucide React icons (Heart for likes, MessageCircle for comments)
- Card-based layouts matching ContentMetadataSidebar
- Consistent color scheme from existing content detail pages

## Requirements Summary

### Functional Requirements

#### Like/Unlike Functionality
1. **Like Button**
   - Display heart icon button on content detail pages
   - Show filled heart if user has liked, outline if not
   - Display current like count next to button
   - Require authentication (redirect to login if not authenticated)
   - Client-side optimistic update for immediate feedback
   - Server-side validation to prevent duplicate likes

2. **Like Tracking**
   - Store user IDs in `likedBy` array (already exists in Content model)
   - Increment/decrement `likeCount` atomically using MongoDB `$inc` and `$addToSet`/`$pull`
   - Prevent duplicate likes by checking if user ID exists in `likedBy` array
   - Return updated like status and count to client

3. **Unlike Functionality**
   - Toggle behavior: clicking filled heart removes like
   - Remove user ID from `likedBy` array
   - Decrement `likeCount`
   - Update UI to show outline heart

#### Comment System

1. **Comment Display**
   - Show all comments for a content item in chronological order (newest first or oldest first - to be decided)
   - Display comment author name, avatar (initials), and timestamp
   - Show nested replies indented beneath parent comments (threaded structure)
   - Show comment count in engagement metrics section
   - Handle empty state when no comments exist

2. **Comment Creation**
   - Provide textarea for comment text input
   - Require authentication to post comments
   - Submit button with loading state
   - Validation: minimum length (e.g., 1 character), maximum length (e.g., 1000 characters)
   - Clear form after successful submission
   - Optimistic UI update or router.refresh() to show new comment

3. **Comment Replies (Threaded)**
   - "Reply" button on each comment
   - Reply form appears inline beneath parent comment
   - Store `parentId` in Comment model to link replies to parents
   - Display replies nested/indented under parent
   - Limit nesting depth to 2 levels (parent -> reply only) to avoid deep threading complexity

4. **Comment Deletion**
   - Delete button visible only to comment author
   - Confirmation modal before deletion (reuse DeleteConfirmationModal pattern)
   - Remove comment from database
   - Handle nested replies: either delete all child replies or show "deleted" placeholder
   - Update comment count after deletion

#### Engagement Stats Display

1. **Content Detail Page Stats**
   - Already displays: views, likes, downloads (in ContentMetadataSidebar)
   - Add: Comment count to engagement metrics grid
   - Icon: MessageCircle from Lucide
   - Format: Same 3-column grid pattern (or expand to 4 columns)

2. **Content Cards (Explore Page)**
   - Add engagement stats to content cards if not already present
   - Display: view count, like count, comment count
   - Use compact format with icons

#### Popular Content Rankings

1. **Ranking Algorithm**
   - Calculate popularity score based on: viewCount + (likeCount * weight) + (commentCount * weight)
   - Suggested weights: likes = 5x, comments = 10x (more valuable than views)
   - Store as computed field or calculate on-the-fly in queries

2. **Popular Content Section**
   - Update Dashboard "Popular Content" section to use new ranking
   - Sort by popularity score instead of just views
   - Show top 6-8 items as currently implemented

3. **Performance Considerations**
   - Create MongoDB index on likeCount and commentCount (if not already indexed)
   - Use aggregation pipeline for efficient sorting
   - Cache popular content query results if needed

### Reusability Opportunities

#### Components to Reuse
- `Button` component for like/unlike and comment actions
- `Card`, `CardHeader`, `CardContent` for comment containers
- `Avatar`, `AvatarFallback` for comment author avatars
- `Textarea` for comment input
- `Badge` for metadata (if needed)
- `Dialog`, `DialogContent`, etc. for delete confirmation
- `DeleteConfirmationModal` pattern for comment deletion
- `ContentMetadataSidebar` structure for engagement stats

#### Backend Patterns to Follow
- Authentication check using `getServerSession(authOptions)`
- Atomic MongoDB updates with `$inc`, `$addToSet`, `$pull`
- ObjectId validation with `mongoose.Types.ObjectId.isValid()`
- Error handling with CastError checks
- Response format: `{ success: boolean, data?: any, error?: string }`
- Database connection via `connectDB()`
- Protected route pattern (401 if not authenticated)

#### UI Patterns to Follow
- Client components with `'use client'` directive for interactive features
- Loading states with boolean flags (isLiking, isSubmitting, isDeleting)
- Optimistic UI updates or router.refresh() after mutations
- Error handling with try/catch and error state display
- Icon usage from Lucide React with aria-hidden="true"
- Responsive classes: `sm:`, `lg:` breakpoints
- Focus-visible rings for accessibility

### Scope Boundaries

#### In Scope
- Like/unlike button on content detail page
- Comment display with threading (max 2 levels)
- Comment creation form
- Comment deletion (owner only)
- Comment count in engagement stats
- Popular content ranking based on engagement metrics
- Authentication checks for all engagement actions
- Optimistic UI updates for better UX

#### Out of Scope
- Comment editing (future enhancement)
- Comment reactions (emoji reactions, etc.)
- Comment moderation or flagging
- Notifications for new comments or likes
- Email alerts for engagement activity
- Advanced comment features (mentions, hashtags, markdown)
- Real-time updates (WebSockets) - use router.refresh() instead
- Comment voting/upvoting (beyond simple like on content)
- Infinite scrolling for comments - load all comments initially
- Comment search or filtering
- User profiles showing liked content or comment history
- Analytics dashboard for engagement metrics (covered in Feature #11)

### Technical Considerations

#### Database Schema

**Comment Model** (new):
```typescript
{
  _id: ObjectId,
  contentId: ObjectId (ref: Content),
  author: ObjectId (ref: User),
  text: string (required, min: 1, max: 1000),
  parentId: ObjectId (ref: Comment, optional),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes needed**:
- `contentId` (for fetching all comments for a content item)
- `parentId` (for fetching replies to a comment)
- `author` (for user-specific queries)
- `createdAt` (for sorting by date)

**Content Model Updates**:
- No schema changes needed (likeCount, likedBy already exist)
- Add virtual field for commentCount or compute on-the-fly

#### API Endpoints to Create

1. **POST /api/content/[id]/like** - Add like
2. **DELETE /api/content/[id]/like** - Remove like
3. **GET /api/content/[id]/comments** - Fetch all comments (with threading)
4. **POST /api/content/[id]/comments** - Create comment
5. **DELETE /api/comments/[commentId]** - Delete comment (with ownership check)

#### Frontend Components to Create

1. **LikeButton.tsx** - Like/unlike button with icon, count, and loading state
2. **CommentSection.tsx** - Container for all comments
3. **CommentList.tsx** - List of comments with threading
4. **CommentItem.tsx** - Individual comment with author, text, timestamp, reply button
5. **CommentForm.tsx** - Textarea and submit button for creating comments
6. **CommentDeleteModal.tsx** - Confirmation modal for deleting comments (reuse DeleteConfirmationModal pattern)

#### State Management
- Use `useState` for local component state (loading, errors)
- Use `router.refresh()` to refetch server data after mutations
- Consider optimistic updates for like button (instant feedback)
- Pass comment data from server component to client components via props

#### Accessibility Considerations

Following `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/frontend/accessibility.md`:

1. **Semantic HTML**
   - Use `<button>` for like/unlike actions (not div or span)
   - Use proper heading hierarchy for comment section
   - Use `<form>` element for comment submission
   - Use `<time>` element for timestamps with datetime attribute

2. **ARIA Attributes**
   - `aria-label` on like button: "Like this content" / "Unlike this content"
   - `aria-pressed` on like button to indicate toggle state (true/false)
   - `aria-live="polite"` for comment count updates
   - `aria-describedby` for form error messages

3. **Keyboard Navigation**
   - All buttons must be keyboard accessible (Tab, Enter, Space)
   - Comment form must be submittable via Enter (with Ctrl/Cmd+Enter for multiline)
   - Focus management: return focus to trigger after closing modals
   - Visible focus indicators on all interactive elements

4. **Screen Reader Support**
   - Descriptive button labels (not just icons)
   - Announce like count changes
   - Announce comment submission success
   - Provide feedback for errors

5. **Color and Contrast**
   - Don't rely solely on color to indicate liked state (use filled vs outline icon)
   - Maintain 4.5:1 contrast ratio for text
   - Error messages in red with text, not just color

6. **Form Accessibility**
   - Label textarea with `<label>` element
   - Associate label with input using `htmlFor` and `id`
   - Display validation errors clearly
   - Disable submit button during submission with loading text

#### Performance Optimizations
- Index MongoDB fields for efficient queries (likeCount, commentCount, createdAt)
- Use aggregation pipeline for popular content ranking
- Limit number of comments loaded initially (e.g., first 50, with "Load More" if needed - or load all if typically small)
- Optimize comment queries with population of author data
- Use atomic operations to prevent race conditions

#### Error Handling
- Handle authentication failures (401 - redirect to login)
- Handle duplicate like attempts gracefully (no error, just ignore)
- Handle missing content (404)
- Handle database connection errors (500)
- Display user-friendly error messages in UI
- Log errors to console for debugging

#### Testing Considerations
- Test like/unlike toggle behavior
- Test duplicate like prevention
- Test comment creation and display
- Test comment deletion (owner only)
- Test threaded replies (parent-child relationship)
- Test authentication requirements
- Test accessibility (keyboard navigation, screen readers)
- Test responsive design (mobile, tablet, desktop)

## Accessibility Standards Compliance

All components must adhere to the guidelines in `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/frontend/accessibility.md`:

- Use semantic HTML elements
- Provide keyboard navigation for all interactive elements
- Maintain color contrast ratios (4.5:1 for normal text)
- Include descriptive alt text and ARIA labels
- Test with screen readers
- Use ARIA attributes appropriately (not as a replacement for semantic HTML)
- Implement logical heading structure
- Manage focus properly in dynamic content and modals

## Code Style and Conventions

Follow existing patterns from:
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/global/conventions.md`
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/frontend/components.md`

Key conventions:
- Functional components with TypeScript
- React Hook Form + Zod for form validation
- Client components marked with `'use client'`
- Server components by default
- shadcn/ui components for UI elements
- Tailwind CSS for styling with responsive breakpoints
- Lucide React for icons
- Mongoose models with timestamps
- NextAuth.js authentication checks
- Error responses with consistent format

## Summary

This specification covers comprehensive engagement features including like/unlike functionality, threaded comments, and updated popular content rankings. The implementation will leverage extensive existing patterns from the FrontHub codebase, including authentication flows, atomic database updates, UI components, modal patterns, and responsive layouts. All features will be built with accessibility as a priority, following established standards for keyboard navigation, screen reader support, and semantic HTML.

No user Q&A was conducted as the user requested to proceed directly with identifying reusable patterns. The requirements are derived from the initial description and aligned with the product roadmap, tech stack, and existing codebase conventions.
