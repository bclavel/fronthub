# Spec Requirements: User Profiles & Content Management

## Initial Description
- Enhanced profile pages displaying user's full submission history in grid format
- Edit/delete functionality for owned content with confirmation modals
- Content edit form pre-populated with existing data
- Author profile view for other users

## Requirements Discussion

### First Round Questions

**Q1: Profile Page URL Structure**
I assume the profile page will be at `/profile/[userId]` or `/users/[userId]`. Which pattern fits better with your existing routing?

**Answer:** `/profile/[userId]` is confirmed.

**Q2: Content Grid Layout**
I'm thinking the content grid should match the existing explore page grid (responsive, card-based). Should we reuse the same ContentCard component and grid layout from the explore page?

**Answer:** Yes, reuse the same ContentCard component and grid layout.

**Q3: Edit/Delete Button Visibility**
I assume edit/delete buttons should only appear on content cards when viewing your own profile (userId matches currentUser.id). Is that correct?

**Answer:** Yes, only on own profile.

**Q4: Confirmation Modal for Delete**
For the delete confirmation, should we use a simple browser confirm() dialog or create a custom modal component? I'm leaning toward a custom modal for better UX and consistency.

**Answer:** Custom modal for better UX.

**Q5: Edit Form Location**
Should the edit form be:
- On a separate page (`/content/[contentId]/edit`)
- In a modal overlay
- Inline on the profile page

I'm assuming a separate edit page would be cleaner and allow for proper URL state management.

**Answer:** Confirmed - separate page at `/content/[contentId]/edit`.

**Q6: Content Deletion Strategy**
When content is deleted, should it be:
- Hard deleted (removed from database and files deleted)
- Soft deleted (marked as deleted but kept in database)

I'm assuming hard delete for simplicity in MVP.

**Answer:** Hard delete for MVP.

**Q7: Profile Page Information Display**
What user information should be displayed on the profile page header?
- Username only
- Username + join date
- Username + join date + bio
- Username + avatar + join date + bio + content count

I'm assuming username, avatar, join date, and total content count would be useful.

**Answer:** Username, avatar, join date, and total content count.

**Q8: Author Profile Access**
When clicking an author name elsewhere in the app (explore page, content detail), it should link to their profile page at `/profile/[userId]`, correct?

**Answer:** Yes, confirmed.

**Q9: Scope Boundaries**
Is there anything explicitly OUT of scope for this feature? For example:
- Profile editing (changing username, avatar, bio)
- Following/followers system
- Private/draft content visibility settings
- Content filtering/sorting on profile

**Answer:** All mentioned items are out of scope. This is purely about viewing profiles and managing content (edit/delete).

### Follow-up Questions

**Follow-up 1: Layout Clarification**
You mentioned the grid should be reused - just to clarify, should the content display be:
- List view (like a table/rows) on the profile page
- Grid view (like explore page) on the profile page
- List for own profile, grid for viewing others

And the edit/delete buttons - should they appear on each card, or in a dropdown menu on the card?

**Answer:** List view for BOTH public and the user's own profile view. Edit/delete buttons should only appear on the user's own profile.

**Follow-up 2: Edit Route Confirmation**
Just confirming the edit route structure: `/content/[contentId]/edit` - this means the route will be at the same level as `/content/[contentId]` (the detail page), correct?

**Answer:** `/content/[contentId]/edit` is confirmed.

**Follow-up 3: File Deletion During Hard Delete**
For hard delete - when content with uploaded files (images, videos) is deleted, should we also delete the associated files from storage, or just the database records?

**Answer:** For this MVP, files are stored in the `/public/uploads` folder. Delete files from there during hard delete.

**Follow-up 4: Existing Code Patterns**
Are there existing features in your codebase with similar patterns we should reference? For example:
- Similar list/grid components
- Existing modal components
- Form components for editing
- User authentication checks for ownership

**Answer:** Reuse logic, patterns, code style & layout from existing components if they exist.

### Existing Code to Reference

**Similar Features Identified:**
- ContentCard component - should be reused for profile page display
- Explore page grid layout - patterns to follow for responsive design
- Content detail page - routing patterns for `/content/[contentId]` to inform edit route
- Existing form patterns - should inform content edit form structure
- Authentication logic - should be referenced for ownership checks

**Note:** The spec-writer should investigate existing components in the codebase to maximize reuse of:
- Layout components and grid/list patterns
- Modal components for delete confirmation
- Form components and validation patterns
- Authentication/authorization logic

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
No visual assets to analyze.

## Requirements Summary

### Functional Requirements

**Profile Page (`/profile/[userId]`):**
- Display user profile header with:
  - Username
  - Avatar
  - Join date
  - Total content count
- Display all content submitted by the user in list view format
- Reuse ContentCard component for content display
- Make content cards clickable to navigate to content detail page
- When viewing own profile (userId matches current user):
  - Show edit and delete buttons on each content card
  - Edit button navigates to `/content/[contentId]/edit`
  - Delete button triggers custom confirmation modal

**Content Edit Page (`/content/[contentId]/edit`):**
- Create dedicated edit page at `/content/[contentId]/edit`
- Pre-populate form with existing content data:
  - Title
  - Description
  - Tags
  - Type
  - URL/file reference
  - Thumbnail
- Validate ownership (only allow editing own content)
- Save changes and redirect back to content detail or profile page
- Follow existing form patterns and validation logic

**Content Deletion:**
- Custom confirmation modal for delete action
- Modal should clearly state what will be deleted
- On confirmation:
  - Hard delete content record from database
  - Delete associated files from `/public/uploads` folder
  - Redirect user back to their profile page
- On cancellation:
  - Close modal, no action taken

**Author Profile Navigation:**
- Add links to author profiles throughout the app:
  - From explore page content cards
  - From content detail page author attribution
  - Any other locations showing author names
- Links should navigate to `/profile/[userId]`

### Reusability Opportunities

**Components to Reuse:**
- ContentCard component for displaying user's content
- Grid/list layout patterns from explore page
- Any existing modal components for delete confirmation
- Form components from content creation for edit form
- Authentication hooks/utilities for ownership checks

**Backend Patterns:**
- User authentication and authorization checks
- File upload handling (for edit form)
- Database query patterns for fetching user's content
- File deletion utilities (or create if doesn't exist)

**Similar Features to Reference:**
- Explore page for content display patterns
- Content detail page for routing structure
- Any existing edit forms in the application
- Authentication guards on routes

### Scope Boundaries

**In Scope:**
- Profile page displaying user information and content history
- View any user's profile page
- Edit owned content via dedicated edit page
- Delete owned content with confirmation modal
- Hard delete with file cleanup from `/public/uploads`
- Navigation to author profiles from explore and detail pages
- Ownership-based visibility of edit/delete controls
- List view for content display on profile pages

**Out of Scope:**
- Profile editing (username, avatar, bio changes)
- Following/followers system
- Private or draft content visibility settings
- Content filtering or sorting on profile page
- Soft delete functionality
- Content statistics or analytics
- Activity history beyond content submissions
- Social features (likes, comments, shares)
- Profile customization or themes

### Technical Considerations

**Routing:**
- Profile page route: `/profile/[userId]`
- Content edit route: `/content/[contentId]/edit`
- Both routes must integrate with existing Next.js routing structure

**Authentication & Authorization:**
- Ownership checks required for edit/delete operations
- Server-side validation to prevent unauthorized edits/deletes
- Client-side conditional rendering of edit/delete buttons

**File Management:**
- Files stored in `/public/uploads` folder
- Hard delete must remove both database records and physical files
- Edit form must handle file uploads/replacements

**Data Fetching:**
- Profile page needs to fetch user data and all their content
- Edit page needs to fetch existing content data
- Use existing data fetching patterns (API routes, React hooks, etc.)

**UI/UX Consistency:**
- Reuse existing ContentCard component
- Follow existing design patterns for forms
- Custom modal for better UX consistency
- List view format for content display on profiles
- Responsive design matching existing pages

**Error Handling:**
- Handle cases where profile user doesn't exist
- Handle cases where content to edit doesn't exist
- Handle unauthorized access attempts
- Handle file deletion failures gracefully

**Technology Stack:**
- Follow existing project tech stack and conventions
- Use established patterns for state management
- Follow existing styling approach (CSS modules, Tailwind, etc.)
- Use existing API structure and conventions
