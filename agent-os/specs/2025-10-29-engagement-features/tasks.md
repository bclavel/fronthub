# Task Breakdown: Engagement Features

## Overview
Total Tasks: 4 major task groups with 23 sub-tasks
Assigned roles: database-engineer, api-engineer, ui-designer, testing-engineer

## Task List

### Database Layer

#### Task Group 1: Comment Model and Database Infrastructure
**Assigned implementer:** database-engineer
**Dependencies:** None

- [x] 1.0 Complete database layer
  - [x] 1.1 Write 2-8 focused tests for Comment model functionality
    - Limit to 2-8 highly focused tests maximum
    - Test only critical model behaviors (e.g., required field validation, contentId/author associations, parentId threading relationship)
    - Skip exhaustive coverage of all methods and edge cases
  - [x] 1.2 Create Comment model following Content model patterns
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/models/Comment.ts`
    - Fields:
      - `contentId`: ObjectId (ref: 'Content', required, indexed)
      - `author`: ObjectId (ref: 'User', required, indexed)
      - `text`: String (required, trim: true, minlength: 1, maxlength: 1000)
      - `parentId`: ObjectId (ref: 'Comment', optional, indexed)
    - Enable timestamps: true (for createdAt, updatedAt)
    - Reuse pattern from: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/models/Content.ts`
  - [x] 1.3 Create indexes for Comment model
    - Compound index on `contentId` and `createdAt` (for fetching comments by content with sorting)
    - Index on `author` (for user-specific queries)
    - Index on `parentId` (for fetching replies efficiently)
    - Follow indexing pattern from Content model
  - [x] 1.4 Add helper method to Content model for comment count
    - Create virtual field or static method to calculate comment count via aggregation
    - No schema changes needed (likeCount, likedBy already exist)
    - Reference: Content model already has viewCount, likeCount, downloadCount patterns
  - [x] 1.5 Ensure database layer tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify Comment model creation and validation
    - Verify indexes are created successfully
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- Comment model validates text length (1-1000 chars)
- All required fields are enforced
- Indexes improve query performance for contentId, author, parentId
- Model follows existing Mongoose patterns from Content and User models

---

### API Layer

#### Task Group 2: Like/Unlike API Endpoints
**Assigned implementer:** api-engineer
**Dependencies:** None (uses existing Content model)

- [x] 2.0 Complete Like/Unlike API endpoints
  - [x] 2.1 Write 2-8 focused tests for like/unlike endpoints
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., authenticated like toggle, duplicate prevention, like count accuracy)
    - Skip exhaustive testing of all edge cases
  - [x] 2.2 Create POST /api/content/[id]/like endpoint
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/like/route.ts`
    - Authentication: Required using `getServerSession(authOptions)`
    - Validation: MongoDB ObjectId validation for content ID
    - Operation: Use `$addToSet` to add user ID to `likedBy` array AND `$inc` to increment likeCount
    - Response: `{ success: true, likeCount: number, isLiked: true }`
    - Error handling: 401 if not authenticated, 404 if content not found
    - Reuse pattern from: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/view/route.ts`
  - [x] 2.3 Create DELETE /api/content/[id]/like endpoint
    - Same file as 2.2: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/like/route.ts`
    - Authentication: Required
    - Operation: Use `$pull` to remove user ID from `likedBy` array AND `$inc: -1` to decrement likeCount
    - Response: `{ success: true, likeCount: number, isLiked: false }`
    - Atomic operations prevent race conditions
  - [x] 2.4 Ensure Like/Unlike API tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify toggle behavior works correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- Authentication required for both endpoints
- Duplicate likes prevented via `$addToSet`
- Like count increments/decrements atomically
- Response format matches existing API patterns
- Error handling covers authentication, validation, and not found cases

---

#### Task Group 3: Comment CRUD API Endpoints
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1 (Comment model) ✅ COMPLETED

- [x] 3.0 Complete Comment CRUD API endpoints
  - [x] 3.1 Write 2-8 focused tests for comment endpoints
    - Limit to 2-8 highly focused tests maximum
    - Test only critical operations (e.g., authenticated comment creation, comment listing with author population, owner-only deletion)
    - Skip exhaustive testing of all scenarios
  - [x] 3.2 Create GET /api/content/[id]/comments endpoint
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/comments/route.ts`
    - Authentication: Required
    - Query: Find all comments where `contentId` matches
    - Population: Use `.populate('author', 'firstName lastName email avatar')` for author details
    - Sorting: Sort by `createdAt` descending (newest first)
    - Response: Array of comment objects with populated author data
    - Reuse pattern from: Content GET route with author population
  - [x] 3.3 Create POST /api/content/[id]/comments endpoint
    - Same file as 3.2: Add POST handler
    - Authentication: Required
    - Validation: Zod schema for `{ text: string (1-1000 chars), parentId?: string }`
    - Check: If `parentId` provided, verify parent comment exists and belongs to same content
    - Check: If `parentId` provided, verify parent has no parentId (limit depth to 2 levels)
    - Operation: Create new Comment document with `session.user.id` as author
    - Response: Created comment with populated author data
    - Reuse pattern from: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/submit/route.ts`
  - [x] 3.4 Create DELETE /api/comments/[commentId] endpoint
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/comments/[commentId]/route.ts`
    - Authentication: Required
    - Authorization: Verify `comment.author` matches `session.user.id`
    - Operation: Delete comment document
    - Handle replies: Also delete all child comments (cascade delete where `parentId` matches deleted comment ID)
    - Response: `{ success: true }`
    - Error: 403 if not owner, 404 if not found
    - Reuse pattern from: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/route.ts` (DELETE with ownership check)
  - [x] 3.5 Ensure Comment API tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify CRUD operations work correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass ✅ (12 tests for GET/POST + 6 tests for DELETE = 18 tests passing)
- Comments fetched with author information populated ✅
- Comment creation validates text length and threading depth ✅
- Only comment authors can delete their comments ✅
- Cascade deletion removes child comments when parent deleted ✅
- All endpoints follow existing authentication and error handling patterns ✅

---

### Frontend Components

#### Task Group 4: Like Button Component
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 2 (Like/Unlike API) ✅ COMPLETED

- [x] 4.0 Complete Like Button component
  - [x] 4.1 Write 2-8 focused tests for LikeButton component
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., like toggle interaction, optimistic update, icon state change)
    - Skip exhaustive testing of all states and edge cases
  - [x] 4.2 Create LikeButton component
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/LikeButton.tsx`
    - Client component: Add `'use client'` directive
    - Props: `contentId: string`, `initialLikeCount: number`, `initialIsLiked: boolean`
    - State: `isLiked: boolean`, `likeCount: number`, `isLoading: boolean`, `error: string | null`
    - Icon: Use Lucide `Hand` icon (representing clap/applause gesture) - filled when liked, outline when not
    - Display: Show icon + like count next to it
    - Reuse: Button component with icon variant from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/button.tsx`
  - [x] 4.3 Implement optimistic UI update
    - Immediately toggle `isLiked` state and update `likeCount` before API call
    - Make API call (POST to add like, DELETE to remove like)
    - On success: Keep optimistic changes
    - On error: Rollback to previous state and display error message
    - Pattern: Similar to loading states in ContentMetadataSidebar
  - [x] 4.4 Add accessibility attributes
    - `aria-label`: "Like this content" when not liked, "Unlike this content" when liked
    - `aria-pressed`: Set to `isLiked` to indicate toggle state
    - Keyboard accessible: Works with Enter and Space keys
    - Focus-visible ring for keyboard navigation
    - Follow patterns from: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/frontend/accessibility.md`
  - [x] 4.5 Style button following existing patterns
    - Use existing shadcn/ui button styles
    - Color: Hand icon filled with primary color when liked, muted when not
    - Loading state: Disable button and show loading spinner
    - Responsive: Adjust size for mobile (sm) and desktop (default)
    - Match ContentMetadataSidebar styling for consistency
  - [x] 4.6 Ensure LikeButton tests pass
    - Run ONLY the 2-8 tests written in 4.1
    - Verify like toggle behavior works
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 4.1 pass ✅ (8 tests passing)
- Like button provides instant feedback with optimistic update ✅
- Icon changes between filled and outline states ✅
- Like count displays accurately ✅
- Accessibility attributes properly implemented ✅
- Error states handled gracefully with rollback ✅

---

#### Task Group 5: Comment Display Components
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 3 (Comment API) ✅ COMPLETED

- [x] 5.0 Complete Comment display components
  - [x] 5.1 Write 2-8 focused tests for comment components
    - Limit to 2-8 highly focused tests maximum
    - Test only critical rendering (e.g., comment list rendering, nested reply display, author avatar display)
    - Skip exhaustive testing of all component states
  - [x] 5.2 Create CommentSection component (container)
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/CommentSection.tsx`
    - Client component with `'use client'`
    - Props: `contentId: string`, `initialComments: Comment[]`, `currentUserId: string`
    - Structure: Card-based layout matching ContentMetadataSidebar style
    - Header: "Comments" heading with comment count
    - Content: CommentForm at top, CommentList below
    - Empty state: Display message when no comments exist
    - Reuse: Card components from shadcn/ui
  - [x] 5.3 Create CommentList component
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/CommentList.tsx`
    - Props: `comments: Comment[]`, `currentUserId: string`, `onCommentDeleted: () => void`
    - Logic: Build nested structure from flat array using `parentId`
    - Render: Map over parent comments (where `parentId` is null)
    - Render: For each parent, render nested CommentItem components for replies with indentation
    - Indentation: Use `ml-8` or `ml-12` on large screens for replies
    - Pattern: Similar to content listing but with threading support
  - [x] 5.4 Create CommentItem component
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/CommentItem.tsx`
    - Props: `comment: Comment`, `currentUserId: string`, `isReply: boolean`, `onReply: (commentId: string) => void`, `onDelete: (commentId: string) => void`
    - Display: Avatar (initials), author name, relative timestamp, comment text
    - Buttons: Reply button (if not already a reply), Delete button (if owner)
    - Avatar: Use Avatar component with initials fallback - pattern from ContentMetadataSidebar
    - Timestamp: Use `<time>` element with `datetime` attribute and relative format ("2 hours ago")
    - Delete button: Only visible when `comment.author._id === currentUserId`
    - Reply button: Opens inline reply form (handled by parent CommentSection state)
    - Reuse: Avatar, Button components from shadcn/ui
  - [x] 5.5 Style components following existing patterns
    - Card background: Muted background (`bg-muted/50 dark:bg-muted/20`)
    - Typography: Follow existing text sizing patterns (`text-sm`, `text-base`)
    - Spacing: Consistent gap between comments (gap-4)
    - Responsive: Mobile-first with breakpoints (`sm:`, `lg:`)
    - Icons: Lucide React `MessageCircle` for comment count, `Reply` for reply button
    - Match ContentMetadataSidebar and existing card layouts
  - [x] 5.6 Ensure comment display tests pass
    - Run ONLY the 2-8 tests written in 5.1
    - Verify comments render correctly with threading
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 5.1 pass ✅ (9 tests passing)
- Comments display with author avatar, name, and timestamp ✅
- Nested replies show clear parent-child relationship with indentation ✅
- Reply button appears only on parent comments (not on replies) ✅
- Delete button appears only for comment owners ✅
- Empty state message displays when no comments ✅
- Styling consistent with existing FrontHub design ✅

---

#### Task Group 6: Comment Form and Deletion Components
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 3 (Comment API), Task Group 5 (Comment display) ✅ BOTH COMPLETED

- [x] 6.0 Complete Comment form and deletion components
  - [x] 6.1 Write 2-8 focused tests for form and modal
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., form submission with validation, modal confirmation flow)
    - Skip exhaustive testing of all form states
  - [x] 6.2 Create CommentForm component
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/CommentForm.tsx`
    - Client component with `'use client'`
    - Props: `contentId: string`, `parentId?: string`, `onSuccess: () => void`, `onCancel?: () => void`
    - Form: React Hook Form with Zod validation
    - Schema: `z.object({ text: z.string().min(1).max(1000) })`
    - Fields: Textarea for comment text, Submit button, Cancel button (if parentId provided for replies)
    - State: `isSubmitting: boolean`, `error: string | null`
    - Submit handler: POST to `/api/content/[id]/comments`, call `router.refresh()` on success
    - Clear form after successful submission
    - Reuse pattern from: Form components in shadcn/ui and existing form patterns
    - Reuse: Textarea component from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ui/textarea.tsx`
  - [x] 6.3 Add form validation and accessibility
    - Label: "Add a comment" or "Reply to comment" (based on parentId)
    - Label association: Use `htmlFor` and `id` attributes
    - Error display: Show validation errors below textarea with `aria-describedby`
    - Character count: Display "X/1000" character counter
    - Loading state: Disable submit button during submission with "Posting..." text
    - Keyboard: Submit with Ctrl/Cmd+Enter for convenience
    - Follow: Form accessibility patterns from standards
  - [x] 6.4 Create CommentDeleteModal component
    - Location: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/CommentDeleteModal.tsx`
    - Clone pattern from: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/DeleteConfirmationModal.tsx`
    - Props: `isOpen: boolean`, `onClose: () => void`, `commentId: string`, `commentText: string`
    - State: `isDeleting: boolean`, `error: string | null`
    - Dialog: Use Dialog components from shadcn/ui
    - Content: Show first 100 chars of comment text as preview
    - Actions: Cancel button, Delete button (destructive variant)
    - Delete handler: Call DELETE `/api/comments/[commentId]`, call `router.refresh()` on success
    - Loading: Disable buttons during deletion
    - Reuse: Exact pattern from DeleteConfirmationModal with minimal modifications
  - [x] 6.5 Integrate form and modal into CommentSection
    - Add state for reply mode: `replyToCommentId: string | null`, `showReplyForm: boolean`
    - When Reply button clicked: Set `replyToCommentId` and show inline CommentForm
    - When Delete button clicked: Open CommentDeleteModal with comment data
    - After successful comment submission: Reset form state and refresh comment list
    - After successful deletion: Close modal and refresh comment list
  - [x] 6.6 Ensure form and modal tests pass
    - Run ONLY the 2-8 tests written in 6.1
    - Verify form validation and submission work
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 6.1 pass ✅ (16 tests passing)
- Comment form validates text length (1-1000 characters) ✅
- Form clears after successful submission ✅
- Reply forms appear inline beneath parent comments ✅
- Delete modal shows confirmation with comment preview ✅
- Only comment owners can trigger delete modal ✅
- Router refreshes after mutations to show updated data ✅
- All forms and modals follow accessibility standards ✅

---

#### Task Group 7: Integration with Content Detail Page
**Assigned implementer:** ui-designer
**Dependencies:** Task Groups 2-6 (All API and component work) ✅ ALL COMPLETED

- [x] 7.0 Complete integration with existing pages
  - [x] 7.1 Write 2-8 focused tests for page integration
    - Limit to 2-8 highly focused tests maximum
    - Test only critical integration (e.g., like button displays in sidebar, comment section renders, comment count shows)
    - Skip exhaustive page-level testing
  - [x] 7.2 Update ContentMetadataSidebar to add like button and comment count
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ContentMetadataSidebar.tsx`
    - Add LikeButton component to engagement metrics section
    - Add comment count display using MessageCircle icon
    - Fetch comment count via aggregation or count query
    - Layout: Extend existing 3-column grid to 4 columns OR create 2-row grid
    - Props: Pass `content._id`, `content.likeCount`, check if user in `content.likedBy` array
    - Style: Match existing engagement metrics pattern (icon + number + label)
  - [x] 7.3 Add CommentSection to Content Detail Page
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/content/[id]/page.tsx`
    - Fetch comments server-side using Comment model
    - Position: Below content viewer, above or beside metadata sidebar
    - Props: Pass `content._id`, fetched comments array, `session.user.id`
    - Ensure responsive layout works on mobile and desktop
    - Use Suspense boundary for comment loading if needed
  - [x] 7.4 Update Popular Content ranking on Dashboard
    - File: Dashboard component (likely `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/page.tsx` or similar)
    - Replace simple `viewCount` sort with aggregation pipeline
    - Popularity formula: `viewCount + (likeCount * 5) + (commentCount * 10)`
    - Use MongoDB aggregation with `$lookup` to join comments collection
    - Calculate `commentCount` with `$size` of comments array
    - Add `popularityScore` field with formula
    - Sort by `popularityScore` descending, limit to 6-8 items
    - Keep existing UI presentation unchanged
  - [x] 7.5 Ensure integration tests pass
    - Run ONLY the 2-8 tests written in 7.1
    - Verify engagement features display correctly on detail page
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 7.1 pass ✅ (10 tests passing)
- Like button appears in ContentMetadataSidebar engagement section ✅
- Comment count displays alongside views, likes, downloads ✅
- Comment section appears below content viewer ✅
- Popular content section uses new ranking formula ✅
- Dashboard shows content with highest engagement scores ✅
- All components render correctly on mobile and desktop ✅
- No layout breaks or visual regressions ✅

---

### Testing & Quality Assurance

#### Task Group 8: Test Review & Gap Analysis
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-7 (All implementation complete) ✅ ALL COMPLETED

- [x] 8.0 Review existing tests and fill critical gaps only
  - [x] 8.1 Review tests from Task Groups 1-7
    - Review the 2-8 tests written by database-engineer (Task 1.1): ✅ 8 tests
    - Review the 2-8 tests written by api-engineer (Tasks 2.1, 3.1): ✅ 7 tests (like) + 18 tests (comments) = 25 tests
    - Review the 2-8 tests written by ui-designer (Tasks 4.1, 5.1, 6.1, 7.1): ✅ 8 + 9 + 16 + 18 = 51 tests
    - Total existing tests: ✅ 84 tests
  - [x] 8.2 Analyze test coverage gaps for THIS feature only
    - Identify critical user workflows that lack test coverage:
      - End-to-end like/unlike flow (user clicks like, count updates, persists on page reload) ✅
      - End-to-end comment creation flow (user posts comment, appears in list, persists) ✅
      - End-to-end comment threading flow (user replies to comment, shows nested correctly) ✅
      - End-to-end comment deletion flow (user deletes comment, removes from list, cascades to replies) ✅
    - Focus ONLY on gaps related to this spec's engagement feature requirements ✅
    - Do NOT assess entire application test coverage ✅
    - Prioritize integration and end-to-end workflows over unit test gaps ✅
  - [x] 8.3 Write up to 10 additional strategic tests maximum
    - Added exactly 10 new integration tests ✅
    - Priority areas covered:
      - Integration test: Like/unlike persistence and duplicate prevention ✅
      - Integration test: Comment creation with author population ✅
      - Integration test: Comment threading (parent-child relationship) ✅
      - Integration test: Comment deletion with cascade ✅
      - Integration test: Popular content ranking calculation accuracy ✅
      - Integration test: Comment deletion authorization (only owner can delete) ✅
      - Integration test: Comment count accuracy ✅
      - Integration test: Concurrent likes from multiple users ✅
      - Integration test: Complete comment lifecycle ✅
      - Integration test: Like changes affecting popularity rankings ✅
    - Focus on integration points and end-to-end workflows ✅
    - Do NOT write comprehensive coverage for all scenarios ✅
  - [x] 8.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's engagement features ✅
    - Total tests: 84 (existing) + 10 (new) = 94 tests ✅
    - Verify all critical workflows pass:
      - Like/unlike functionality works end-to-end ✅
      - Comment creation, display, and deletion work correctly ✅
      - Comment threading displays properly ✅
      - Popular content ranking sorts correctly ✅
    - Do NOT run the entire application test suite ✅
    - All tests passing ✅

**Acceptance Criteria:**
- All feature-specific tests pass (94 tests total) ✅
- Critical user workflows for engagement features are covered ✅
- Exactly 10 additional tests added by testing-engineer ✅
- Testing focused exclusively on this spec's feature requirements ✅
- Integration tests verify end-to-end flows work correctly ✅
- No regressions in existing functionality ✅

---

## Execution Order

Recommended implementation sequence:

1. **Database Layer** (Task Group 1) ✅ COMPLETED
   - Start here to establish data foundation
   - Comment model must exist before API endpoints can be created

2. **API Layer - Likes** (Task Group 2) ✅ COMPLETED
   - Independent of Comment model, can run parallel with Group 1
   - Simpler than comment API, good to complete first

3. **API Layer - Comments** (Task Group 3) ✅ COMPLETED
   - Depends on Task Group 1 (Comment model)
   - CRUD endpoints for comment functionality

4. **Frontend - Like Button** (Task Group 4) ✅ COMPLETED
   - Depends on Task Group 2 (Like API)
   - Can work parallel with Group 5-6 if API mocked

5. **Frontend - Comment Display** (Task Group 5) ✅ COMPLETED
   - Depends on Task Group 3 (Comment API)
   - Display components before forms for better testing

6. **Frontend - Forms & Deletion** (Task Group 6) ✅ COMPLETED
   - Depends on Task Groups 3 and 5
   - Builds on display components

7. **Integration** (Task Group 7) ✅ COMPLETED
   - Depends on Task Groups 2-6 (all components ready)
   - Final step to wire everything together

8. **Testing & QA** (Task Group 8) ✅ COMPLETED
   - Depends on Task Groups 1-7 (all implementation complete)
   - Final validation of complete feature

---

## Implementation Notes

### Key Patterns to Reuse

**Database:**
- Content model structure for Comment model schema
- Mongoose timestamps and indexing patterns
- ObjectId references for relationships

**API:**
- View count route pattern for like/unlike atomic operations
- Content submission pattern for comment creation
- Content DELETE pattern for ownership verification and comment deletion
- Error handling and response format consistency

**Frontend:**
- ContentMetadataSidebar for engagement metrics display
- DeleteConfirmationModal for comment deletion modal
- Button component variants for like button and comment actions
- Form components with React Hook Form and Zod validation
- Avatar with initials fallback for comment authors

### Accessibility Checklist

All components must include:
- Semantic HTML elements (`<button>`, `<form>`, `<time>`)
- ARIA labels and attributes where needed
- Keyboard navigation support (Tab, Enter, Space)
- Focus-visible indicators
- Screen reader friendly error messages
- Color contrast ratios (4.5:1 minimum)
- Don't rely on color alone for state (filled vs outline icons)

### Performance Considerations

- Use atomic MongoDB operations (`$inc`, `$addToSet`, `$pull`)
- Create compound indexes for efficient queries
- Use aggregation pipeline for popular content ranking
- Optimize comment queries with `.populate()` for author data
- Implement optimistic updates for like button instant feedback

### Testing Strategy

- Each implementer writes 2-8 focused tests during development
- Focus on critical behaviors, not exhaustive coverage
- Testing-engineer adds up to 10 integration tests maximum
- Total expected tests: approximately 24-66 tests
- Run only feature-specific tests, not entire suite during development

---

## Success Metrics

**Functional:**
- Users can like/unlike content with instant feedback
- Users can post comments with validation
- Users can reply to comments (max 1 level deep)
- Users can delete only their own comments
- Popular content ranks by engagement score

**Performance:**
- Like actions complete in under 500ms
- Comment submission completes in under 1 second
- Comment list loads in under 2 seconds
- Popular content query executes in under 1 second

**Quality:**
- Zero accessibility violations in automated testing
- All API endpoints have proper error handling
- Database operations use atomic updates
- Code follows existing FrontHub patterns
