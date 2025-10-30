# Specification: Engagement Features

## Goal
Enable users to engage with FrontHub content through likes and threaded comments, while surfacing popular content based on comprehensive engagement metrics (views, likes, comments) to improve content discovery and community interaction.

## User Stories
- As a user, I want to like content I find valuable so that I can save it for later and help others discover quality resources
- As a user, I want to unlike content I previously liked so that I can manage my preferences
- As a user, I want to see how many likes and comments a piece of content has so that I can gauge its popularity and usefulness
- As a user, I want to comment on content to ask questions, share insights, or provide feedback to the author and community
- As a user, I want to reply to specific comments to have focused discussions and threaded conversations
- As a user, I want to delete my own comments if I made a mistake or no longer want them visible
- As a content creator, I want to see engagement metrics on my content so that I understand what resonates with the team
- As a user browsing the dashboard, I want to see truly popular content based on meaningful engagement (not just views) so that I can find the most valuable resources

## Core Requirements

### Functional Requirements

#### Like/Unlike System
- Like button displays on content detail pages with filled heart icon when liked, outline when not liked
- Display current like count next to button
- Require authentication to like (redirect to login if not authenticated)
- Toggle behavior: clicking filled heart removes like, clicking outline adds like
- Server-side duplicate prevention using MongoDB `$addToSet` and `$pull` operators on `likedBy` array
- Optimistic UI update for immediate feedback before server response
- Track which users liked content via existing `likedBy` array in Content model
- Accessible button with proper ARIA attributes (`aria-label`, `aria-pressed`)

#### Threaded Comment System
- Display all comments for content in chronological order (newest first)
- Show comment author name, avatar (initials), and formatted timestamp
- Nested replies displayed indented beneath parent comments
- Comment count displayed in engagement metrics section alongside views, likes, downloads
- Empty state message when no comments exist
- Create comment form with textarea, validation (min 1 char, max 1000 chars), and submit button
- Reply button on each comment to create nested reply (limit depth to 2 levels: parent and reply only)
- Delete button visible only to comment author with confirmation modal
- Ownership verification on server for comment deletion
- Loading states during comment submission and deletion
- Form clears after successful submission
- Use `router.refresh()` after mutations to update comment list

#### Engagement Stats Display
- Add comment count to existing engagement metrics grid in `ContentMetadataSidebar`
- Maintain existing 3-column layout (views, likes, downloads), expand to include comments or create 2-row grid
- Use `MessageCircle` icon from Lucide React for comment count
- Follow same styling pattern: icon + number + label in muted card background
- Display engagement stats on content cards in explore page (compact format)

#### Popular Content Rankings
- Calculate popularity score: `viewCount + (likeCount * 5) + (commentCount * 10)`
- Update dashboard "Popular Content" section to sort by popularity score instead of views only
- Use MongoDB aggregation pipeline for efficient calculation and sorting
- Add indexes on `likeCount` field (commentCount will be calculated via aggregation)
- Cache popular content query results if performance requires optimization

### Non-Functional Requirements

#### Performance
- Use atomic MongoDB operations (`$inc`, `$addToSet`, `$pull`) to prevent race conditions
- Index `contentId`, `author`, `parentId`, and `createdAt` fields in Comment model
- Optimize comment queries with population of author data (single query with `.populate()`)
- Load all comments initially (pagination can be added later if needed)
- Use aggregation pipeline for efficient popular content ranking calculations

#### Accessibility
- All interactive elements keyboard accessible (Tab, Enter, Space)
- Visible focus indicators on all buttons and links (focus-visible ring)
- ARIA labels on like button: "Like this content" / "Unlike this content"
- ARIA pressed attribute on like button to indicate toggle state
- Comment form labels properly associated with inputs using `htmlFor` and `id`
- Screen reader announcements for like count changes and comment submission success
- Error messages visible to screen readers with `aria-describedby`
- Use `<time>` element with `datetime` attribute for timestamps
- Maintain 4.5:1 color contrast ratio for all text
- Don't rely solely on color for liked state (use filled vs outline icon)

#### Security
- Authentication required for all engagement actions (like, comment, delete)
- Verify comment ownership on server before allowing deletion
- Validate and sanitize all comment text input
- Prevent XSS attacks through proper React escaping and validation
- Rate limiting consideration for comment creation (can be added in future)

## Visual Design

No mockups provided. Implementation follows existing FrontHub design patterns:

- **Like Button**: Outline `Heart` icon from Lucide React, fills with color when liked, displayed near engagement stats
- **Comment Section**: Card-based layout below content viewer, matching `ContentMetadataSidebar` style
- **Comment Items**: Avatar (initials), author name, timestamp, comment text, reply button, delete button (owner only)
- **Nested Replies**: Left indentation (e.g., `ml-8` or `ml-12` on large screens) to show parent-child relationship
- **Comment Form**: Textarea with submit button, follows existing form patterns from content submission
- **Responsive Design**: Mobile-first approach with responsive breakpoints (`sm:`, `lg:`) matching existing components
- **Color Scheme**: Existing shadcn/ui theme variables (primary, muted, foreground, destructive, etc.)
- **Icons**: Lucide React icons with `aria-hidden="true"` attribute

## Reusable Components

### Existing Code to Leverage

#### Database Models
- **Content Model** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/models/Content.ts`):
  - Already has `likeCount`, `likedBy` array, `viewCount`, `downloadCount` fields
  - Pattern: ObjectId references, default values, min validators, timestamps enabled
  - Pattern: Indexes on engagement fields and author
  - Reuse: No schema changes needed for likes, follow same patterns for Comment model

- **User Model**: Referenced for author relationships

#### API Route Patterns
- **View Count Route** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/view/route.ts`):
  - Pattern: `getServerSession(authOptions)` for authentication
  - Pattern: `mongoose.Types.ObjectId.isValid()` for ID validation
  - Pattern: Atomic `$inc` operator for counter updates
  - Pattern: Response format `{ success: boolean, data?, error? }`
  - Pattern: Error handling for CastError and generic errors
  - Reuse: Duplicate entire pattern for like/unlike endpoints

- **Content DELETE Route** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/route.ts`):
  - Pattern: Ownership verification comparing `session.user.id` with document `author`
  - Pattern: 403 Forbidden for unauthorized attempts
  - Reuse: Same ownership check for comment deletion

#### UI Components
- **ContentMetadataSidebar** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ContentMetadataSidebar.tsx`):
  - Pattern: 3-column grid for engagement metrics with icons, counts, and labels
  - Pattern: Muted background cards (`bg-muted/50 dark:bg-muted/20`)
  - Pattern: Loading state with `isLoading` boolean during async operations
  - Pattern: Error handling in try/catch blocks
  - Pattern: Responsive text sizing (`text-xl sm:text-2xl`)
  - Pattern: Avatar with initials fallback
  - Reuse: Add like button and comment count to existing engagement section

- **DeleteConfirmationModal** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/DeleteConfirmationModal.tsx`):
  - Pattern: Dialog with `isOpen` state, `onClose` callback
  - Pattern: `isDeleting` loading state with disabled buttons
  - Pattern: Error display within modal
  - Pattern: AlertTriangle icon for destructive actions
  - Pattern: `router.refresh()` after successful deletion
  - Reuse: Clone pattern for comment deletion modal with minimal modifications

- **Button Component** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/button.tsx`):
  - Variants: default, destructive, outline, secondary, ghost, link
  - Sizes: default, sm, lg, icon
  - Reuse: Icon size for like button, default size for comment buttons

- **Form Components** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/form.tsx`):
  - Pattern: React Hook Form with FormProvider
  - Pattern: FormItem, FormLabel, FormControl, FormMessage structure
  - Pattern: Zod validation integration
  - Reuse: For comment creation form

- **Textarea Component** (`/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/textarea.tsx`):
  - Pattern: Consistent border, focus ring, placeholder styling
  - Reuse: For comment text input

- **Card, Avatar, Badge**: shadcn/ui components following existing patterns

### New Components Required

#### Comment Model (Database)
- New Mongoose model not existing in codebase
- Follow patterns from Content and User models
- Store `contentId`, `author`, `text`, `parentId` (optional for threading)
- Enable timestamps for `createdAt` and `updatedAt`
- Indexes on `contentId`, `author`, `parentId`, `createdAt`
- Validation: text length (min 1, max 1000), required fields

#### API Endpoints (New)
- `POST /api/content/[id]/like` - Add like using `$addToSet` and `$inc`
- `DELETE /api/content/[id]/like` - Remove like using `$pull` and `$inc: -1`
- `GET /api/content/[id]/comments` - Fetch comments with author population and threading logic
- `POST /api/content/[id]/comments` - Create comment with validation
- `DELETE /api/comments/[commentId]` - Delete comment with ownership check

#### Frontend Components (New)
- **LikeButton.tsx** - Client component with toggle state, optimistic update, loading state
- **CommentSection.tsx** - Container component for comment form and list
- **CommentList.tsx** - Iterates over comments, handles threading display
- **CommentItem.tsx** - Individual comment with author, text, timestamp, reply/delete buttons
- **CommentForm.tsx** - Textarea with submit button, validation, loading state
- **CommentDeleteModal.tsx** - Confirmation dialog reusing DeleteConfirmationModal pattern

#### Helper Functions
- Calculate comment count for content (MongoDB aggregation or count query)
- Format timestamps relative to now ("2 hours ago") or absolute date
- Calculate popularity score (could be MongoDB aggregation expression)
- Build nested comment tree structure from flat array with `parentId` references

## Technical Approach

### Database

#### Comment Model Schema
```typescript
{
  _id: ObjectId,
  contentId: ObjectId (ref: 'Content', required, indexed),
  author: ObjectId (ref: 'User', required, indexed),
  text: String (required, trim, minlength: 1, maxlength: 1000),
  parentId: ObjectId (ref: 'Comment', optional, indexed),
  createdAt: Date (auto-generated via timestamps),
  updatedAt: Date (auto-generated via timestamps)
}
```

#### Indexes
- `contentId` (for fetching all comments for content)
- `author` (for user-specific queries)
- `parentId` (for fetching replies)
- `createdAt` (for sorting by date)

#### Content Model Updates
- No schema changes needed (existing fields support likes)
- Add virtual field or aggregation for `commentCount` when fetching content

### API Endpoints

#### POST /api/content/[id]/like
- Authentication: Required (check session)
- Validation: Valid ObjectId for content ID
- Operation: `$addToSet` to add user ID to `likedBy`, `$inc` likeCount by 1
- Response: `{ success: true, likeCount, isLiked: true }`
- Error: 401 if not authenticated, 404 if content not found

#### DELETE /api/content/[id]/like
- Authentication: Required
- Validation: Valid ObjectId for content ID
- Operation: `$pull` to remove user ID from `likedBy`, `$inc` likeCount by -1
- Response: `{ success: true, likeCount, isLiked: false }`

#### GET /api/content/[id]/comments
- Authentication: Required
- Validation: Valid ObjectId for content ID
- Query: Find all comments where `contentId` matches, populate author
- Sorting: Sort by `createdAt` ascending or descending (decide during implementation)
- Response: Array of comment objects with author data
- Threading: Client-side organization into parent-child structure using `parentId`

#### POST /api/content/[id]/comments
- Authentication: Required
- Validation: Zod schema for `{ text: string, parentId?: string }`
- Check: If `parentId` provided, verify parent comment exists and belongs to same content
- Check: If `parentId` provided, verify nesting depth doesn't exceed 1 level (only 1 level of replies)
- Operation: Create new Comment document with authenticated user as author
- Response: Created comment object with author data populated

#### DELETE /api/comments/[commentId]
- Authentication: Required
- Validation: Valid ObjectId for comment ID
- Authorization: Verify comment.author matches session.user.id
- Operation: Delete comment document
- Handle Replies: Either delete all child comments (CASCADE) or show placeholder (decide during implementation)
- Response: `{ success: true }`
- Error: 403 if not owner, 404 if not found

### Frontend Components

#### LikeButton Component
- Client component (`'use client'`)
- Props: `contentId`, `initialLikeCount`, `initialIsLiked`
- State: `isLiked`, `likeCount`, `isLoading`
- Optimistic update: Immediately toggle state and update count before API call
- Rollback: If API fails, revert optimistic changes and show error
- Accessibility: `aria-label`, `aria-pressed`, keyboard accessible
- Icon: Filled `Heart` when liked, outline when not liked

#### CommentSection Component
- Client component
- Props: `contentId`, `currentUserId`
- Contains: CommentForm at top, CommentList below
- Fetch comments on mount or receive as prop from server component
- Refresh comments after successful submission or deletion

#### CommentList Component
- Props: `comments` (array), `currentUserId`, `onDelete` callback
- Logic: Build nested structure from flat array using `parentId`
- Render: Map over parent comments, render CommentItem for each
- Render: For each parent, map over replies and render nested CommentItem with indentation

#### CommentItem Component
- Props: `comment`, `currentUserId`, `isReply`, `onReply`, `onDelete`
- Display: Avatar, author name, timestamp, comment text
- Buttons: Reply button (if not already a reply, to limit depth), Delete button (if owner)
- Reply state: Toggle inline reply form when reply button clicked
- Accessibility: Semantic HTML, proper ARIA labels, keyboard navigation

#### CommentForm Component
- Props: `contentId`, `parentId?` (optional for replies), `onSuccess` callback
- Form: React Hook Form with Zod validation
- Validation: `text.min(1).max(1000)`
- State: `isSubmitting`, `error`
- Submit: POST to API, clear form on success, call onSuccess callback
- Accessibility: Label associated with textarea, error messages with aria-describedby

#### CommentDeleteModal Component
- Clone DeleteConfirmationModal pattern
- Props: `isOpen`, `onClose`, `commentId`, `commentText` (preview)
- State: `isDeleting`, `error`
- Delete: Call DELETE endpoint, refresh on success

### State Management

- Use `useState` for component-local state (loading, errors, form data)
- Use `router.refresh()` from `next/navigation` to refetch server data after mutations
- Pass data from server components to client components via props when possible
- Optimistic updates for like button (immediate feedback, rollback on error)
- No global state management library needed (keep it simple with React state and server refresh)

### Popular Content Ranking

#### Popularity Score Calculation
- Formula: `viewCount + (likeCount * 5) + (commentCount * 10)`
- Implementation: MongoDB aggregation pipeline
```typescript
[
  {
    $lookup: {
      from: 'comments',
      localField: '_id',
      foreignField: 'contentId',
      as: 'comments'
    }
  },
  {
    $addFields: {
      commentCount: { $size: '$comments' },
      popularityScore: {
        $add: [
          '$viewCount',
          { $multiply: ['$likeCount', 5] },
          { $multiply: [{ $size: '$comments' }, 10] }
        ]
      }
    }
  },
  { $sort: { popularityScore: -1 } },
  { $limit: 8 }
]
```

#### Dashboard Integration
- Update dashboard query to use aggregation pipeline instead of simple sort by viewCount
- Maintain same UI presentation (top 6-8 content cards)
- Cache results if query becomes slow (use Next.js revalidation or Redis)

## Out of Scope

The following features are explicitly excluded from this implementation and may be considered for future enhancements:

- Comment editing functionality
- Comment reactions (emoji reactions beyond simple likes)
- Comment moderation, flagging, or reporting system
- Real-time updates using WebSockets (use router.refresh() instead)
- Notifications for new comments, likes, or replies
- Email alerts for engagement activity
- Advanced comment features (mentions, hashtags, markdown formatting)
- Comment voting/upvoting separate from content likes
- Infinite scrolling or pagination for comments (load all initially)
- Comment search or filtering functionality
- User profiles showing liked content or comment history
- Analytics dashboard for engagement trends (covered in Feature #11)
- Rate limiting on comment creation (can be added later if abuse occurs)
- Comment permalinks or deep linking
- Threaded email replies creating comments

## Success Criteria

### Functional Success
- Users can like and unlike content with immediate visual feedback
- Like counts accurately reflect unique user likes (no duplicates)
- Users can create comments with validation enforced
- Comments display in chronological order with author information
- Users can reply to comments with clear parent-child relationship (max 1 level)
- Users can delete only their own comments with confirmation
- Comment count displays accurately in engagement metrics section
- Popular content section shows content sorted by engagement score, not just views

### Performance Metrics
- Like/unlike actions complete in under 500ms
- Comment submission completes in under 1 second
- Comment list loads in under 2 seconds for up to 100 comments
- Popular content query executes in under 1 second with aggregation pipeline

### User Experience Goals
- Like button provides instant feedback before server response (optimistic update)
- Error messages are clear and actionable
- All interactions are keyboard accessible
- Screen readers can navigate and interact with all engagement features
- Mobile users have same functionality as desktop users
- Loading states clearly indicate ongoing operations

### Quality Standards
- Zero accessibility violations in automated testing (Lighthouse, axe)
- All API endpoints have error handling for edge cases
- Comment text is properly sanitized to prevent XSS
- Database operations use atomic updates to prevent race conditions
- Code follows existing FrontHub patterns and conventions
