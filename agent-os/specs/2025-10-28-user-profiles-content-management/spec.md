# Specification: User Profiles & Content Management

## Goal
Enable users to view profile pages showing submission history, edit their own content, and delete content with confirmation, while providing navigation to author profiles throughout the app.

## User Stories
- As a user, I want to view any user's profile page to see their submission history and basic information
- As a user, I want to view my own profile page to see all content I've submitted
- As a content author, I want to edit my submitted content to fix errors or update information
- As a content author, I want to delete my submitted content when it's no longer relevant
- As a user browsing content, I want to click on author names to view their profile page

## Core Requirements

### Functional Requirements
- Profile page displays user information (username, avatar, join date, content count)
- Profile page shows all content submitted by user in list view format
- Edit/delete buttons appear only on user's own profile
- Content editing via dedicated page with pre-populated form
- Content deletion with custom confirmation modal
- Hard delete removes database records and physical files from `/public/uploads`
- Author name links throughout app navigate to profile pages
- Ownership validation prevents unauthorized edits/deletes

### Non-Functional Requirements
- Server-side authorization checks for edit/delete operations
- Responsive design matching existing page patterns
- Accessible modal and form interactions
- Optimistic UI updates after successful operations
- Error handling for missing content, unauthorized access, and file deletion failures

## Visual Design
No mockups provided. Follow existing application design patterns:
- Reuse ContentCard component from explore page
- Match responsive patterns from existing pages
- Use consistent spacing and typography
- Follow established color scheme and card layouts
- List view format for content display (not grid)

## Reusable Components

### Existing Code to Leverage

**Components:**
- `ContentCard` - Reuse for displaying user's content with edit/delete buttons
- `EmptyState` - For empty profile states and error states
- `Form`, `Input`, `Textarea`, `Button` from `@/components/ui` - For edit form
- `Avatar`, `AvatarFallback` from `@/components/ui/avatar` - For profile header
- `Card`, `CardHeader`, `CardContent` from `@/components/ui/card` - For profile layout

**Patterns:**
- Authentication pattern from `getCurrentUser()` in `/lib/auth/session.ts`
- API route structure from `/api/content/[id]/route.ts`
- Form validation with React Hook Form + Zod from `/app/submit/page.tsx`
- File upload handling from `/lib/utils/fileUpload.ts`
- Error handling patterns from existing API routes

**UI Patterns:**
- Radix UI Dialog for custom confirmation modal (install if needed)
- Loading states with skeleton loaders like `ContentGrid`
- Responsive classes following existing pattern (mobile-first with sm/lg breakpoints)

### New Components Required

**Profile Page Components:**
- `ProfileHeader` - Display user avatar, name, join date, content count
- `ContentList` - List view variant (not grid) for profile content display
- `ContentActionButtons` - Edit/delete button group for owned content
- `DeleteConfirmationModal` - Custom modal for delete confirmation

**Edit Page:**
- Edit form page at `/content/[contentId]/edit` following submit page patterns
- Pre-population logic for existing content data

**Utilities:**
- File deletion utility for removing files from `/public/uploads` during hard delete
- Ownership validation helper for server-side authorization checks

## Technical Approach

### Database
**Models:** Use existing `Content` and `User` models
- Content model already has author field (ObjectId reference to User)
- User model has firstName, lastName, avatar, createdAt fields
- No schema changes required

**Queries:**
- Profile page: Fetch user by ID + all content by author ID
- Edit page: Fetch content by ID with author population
- Delete operation: Find content by ID, verify ownership, delete record + files

**Indexes:** Leverage existing index on `Content.author` field for efficient profile queries

### API

**New Endpoints:**

`GET /api/users/[userId]`
- Fetch user profile data
- Return: user info (firstName, lastName, avatar, createdAt) + content count
- Authentication required
- 404 if user not found

`GET /api/users/[userId]/content`
- Fetch all content by user
- Return: array of content with populated author
- Support pagination (page, limit query params)
- Authentication required

`PATCH /api/content/[contentId]`
- Update existing content
- Validate ownership (content.author === session.user.id)
- Support file replacement (handle old file deletion)
- Validate with Zod schema
- Return updated content
- 403 if not owner, 404 if not found

`DELETE /api/content/[contentId]`
- Delete content record
- Validate ownership
- Delete associated files from `/public/uploads`
- Return 204 on success
- 403 if not owner, 404 if not found

**Modified Endpoints:**
- Ensure `/api/content/explore` and `/api/content/[id]` populate author with enough data for profile links

### Frontend

**Pages:**

`/app/profile/[userId]/page.tsx` (Server Component)
- Fetch user data and content
- Render ProfileHeader + ContentList
- Pass current user ID for ownership checks
- Handle 404 for missing users

`/app/content/[contentId]/edit/page.tsx` (Client Component)
- Fetch existing content data
- Pre-populate form with existing values
- Handle file upload (optional replacement)
- Redirect to content detail or profile on success
- Server-side ownership validation before rendering

**Components:**

`ProfileHeader.tsx`
- Display Avatar, full name, join date (formatted), content count
- Responsive layout matching existing patterns
- Use date-fns for date formatting

`ContentList.tsx`
- List view (not grid) of content items
- Reuse ContentCard but in list layout
- Include ContentActionButtons for owned content
- Empty state when no content

`ContentActionButtons.tsx`
- Edit button (navigates to `/content/[id]/edit`)
- Delete button (opens DeleteConfirmationModal)
- Only rendered when `isOwner` prop is true

`DeleteConfirmationModal.tsx`
- Radix UI Dialog component
- Clear warning message
- Confirm/Cancel actions
- Loading state during deletion
- Error display if deletion fails

**Navigation Updates:**
- Modify ContentCard to make author name clickable (Link to `/profile/[userId]`)
- Modify ContentMetadataSidebar author section to link to profile
- Modify ExplorePageClient if author shown there

### Testing

**Unit Tests:**
- Profile page component rendering
- Content list with ownership logic
- Delete confirmation modal interactions
- Form validation for edit page
- API route handlers (ownership checks, validation)

**Integration Tests:**
- End-to-end profile viewing flow
- Content editing flow (fetch, update, redirect)
- Content deletion flow (delete record + files)
- Authorization checks (prevent unauthorized edits/deletes)
- File deletion verification

**Edge Cases:**
- Profile page for user with no content
- Attempting to edit/delete another user's content
- Content not found scenarios
- File deletion failures (log but don't fail request)
- Missing or invalid user/content IDs

## Out of Scope
- Profile editing (changing username, avatar, bio)
- Following/followers system
- Private or draft content visibility settings
- Content filtering or sorting on profile page
- Soft delete functionality
- Content statistics or analytics beyond counts
- Activity history beyond content submissions
- Social features (likes, comments, shares on profile)
- Profile customization or themes

## Success Criteria
- Users can view any profile page at `/profile/[userId]` with accurate data
- Authors can successfully edit their own content via `/content/[contentId]/edit`
- Authors can delete their own content with confirmation
- Files are removed from `/public/uploads` on content deletion
- Unauthorized edit/delete attempts return 403 errors
- Author links throughout app navigate to profile pages
- All interactions are responsive and accessible
- Profile loads in under 2 seconds for users with up to 100 submissions
