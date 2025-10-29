# Task Breakdown: User Profiles & Content Management

## Overview
Total Tasks: 4 major task groups with 30+ sub-tasks
Assigned roles: database-engineer, api-engineer, ui-designer, testing-engineer

## Task List

### API Layer - User Profile Endpoints

#### Task Group 1: User Profile API Endpoints
**Assigned implementer:** api-engineer
**Dependencies:** None (uses existing Content and User models)

- [x] 1.0 Complete User Profile API endpoints
  - [x] 1.1 Write 2-8 focused tests for user profile endpoints
    - Limit to 2-8 highly focused tests maximum
    - Test critical API behaviors: GET user profile with 200 response, GET user content with pagination, 404 when user not found, authentication requirement
    - Skip exhaustive testing of all edge cases and validation scenarios
  - [x] 1.2 Create GET /api/users/[userId] endpoint
    - Fetch user by ID from existing User model
    - Return user info: firstName, lastName, avatar, createdAt
    - Calculate and return content count
    - Require authentication with NextAuth session check
    - Return 404 if user not found
    - Follow API response standards from `backend/api.md`
  - [x] 1.3 Create GET /api/users/[userId]/content endpoint
    - Fetch all content where author equals userId
    - Populate author field with user data
    - Support pagination with page and limit query params
    - Sort by createdAt descending (newest first)
    - Require authentication
    - Return content array with pagination metadata
    - Use existing Content model and author index
  - [x] 1.4 Add Zod validation schemas
    - Create schema for query parameters (page, limit)
    - Validate pagination params (page >= 1, limit between 1-50)
    - Return 400 with clear errors for invalid params
  - [x] 1.5 Ensure user profile API tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify critical endpoints respond correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- GET /api/users/[userId] returns user profile with content count
- GET /api/users/[userId]/content returns paginated content list
- Authentication is required and validated
- Proper 404/401 status codes returned
- Response follows established API standards

### API Layer - Content Management Endpoints

#### Task Group 2: Content Edit & Delete API Endpoints
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1 (for ownership patterns)

- [x] 2.0 Complete Content Management API endpoints
  - [x] 2.1 Write 2-8 focused tests for content management endpoints
    - Limit to 2-8 highly focused tests maximum
    - Test critical behaviors: PATCH updates content with ownership check, DELETE removes record and files, 403 when not owner, file deletion on update when file replaced
    - Skip exhaustive testing of all validation rules and edge cases
  - [x] 2.2 Create PATCH /api/content/[contentId] endpoint
    - Fetch existing content by ID
    - Verify ownership (content.author equals session.user.id)
    - Return 403 if not owner, 404 if not found
    - Validate request body with Zod schema (reuse from submit page)
    - Support file replacement: delete old files if new ones uploaded
    - Update content fields: title, description, tags, type, url, thumbnail
    - Return updated content with 200 status
    - Follow patterns from existing API routes
  - [x] 2.3 Create DELETE /api/content/[contentId] endpoint
    - Fetch content by ID
    - Verify ownership (content.author equals session.user.id)
    - Return 403 if not owner, 404 if not found
    - Delete associated files from /public/uploads folder
    - Delete content record from database
    - Return 204 No Content on success
    - Log but don't fail if file deletion fails (file may not exist)
  - [x] 2.4 Create file deletion utility function
    - Create utility in /lib/utils/fileUtils.ts (or similar)
    - Accept file path(s) and delete from /public/uploads
    - Handle missing files gracefully (log warning, don't throw)
    - Support deleting multiple files (array of paths)
    - Use Node.js fs module with promises
  - [x] 2.5 Update existing content endpoints to populate author
    - Ensure GET /api/content/explore populates author with firstName, lastName, avatar, and id
    - Ensure GET /api/content/[id] populates author with full profile data
    - This enables author profile links throughout the app
  - [x] 2.6 Ensure content management API tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify edit and delete operations work with ownership
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- PATCH /api/content/[contentId] updates content for owner only
- DELETE /api/content/[contentId] removes record and files for owner only
- Proper ownership validation prevents unauthorized access
- Files deleted from /public/uploads on content deletion
- Existing endpoints populate author data for profile links

### Frontend - Profile Page & Components

#### Task Group 3: Profile Page and User Components
**Assigned implementer:** ui-designer
**Dependencies:** Task Groups 1 & 2

- [x] 3.0 Complete profile page and user components
  - [x] 3.1 Write 2-8 focused tests for profile components
    - Limit to 2-8 highly focused tests maximum
    - Test critical UI behaviors: ProfileHeader renders user data, ContentList displays content in list view, edit/delete buttons only visible to owner, author name links to profile
    - Skip exhaustive testing of all component states and interactions
  - [x] 3.2 Create ProfileHeader component
    - Display Avatar component from @/components/ui/avatar
    - Show full name (firstName + lastName)
    - Format and display join date using date-fns
    - Show content count with label
    - Responsive layout: stack on mobile, horizontal on desktop
    - Match existing design patterns and spacing
    - Use Card, CardHeader, CardContent from @/components/ui/card
  - [x] 3.3 Create ContentList component
    - Display content in list view format (NOT grid)
    - Reuse ContentCard component but adapt for list layout
    - Accept content array and isOwner boolean as props
    - Show EmptyState component when no content
    - Pass isOwner to ContentActionButtons for conditional rendering
    - Implement responsive design matching existing pages
  - [x] 3.4 Create ContentActionButtons component
    - Only render when isOwner prop is true
    - Edit button: navigates to /content/[contentId]/edit using Next.js Link
    - Delete button: opens DeleteConfirmationModal with content ID
    - Use Button components from @/components/ui
    - Use Pencil and Trash icons from lucide-react
    - Style buttons consistently with existing patterns
  - [x] 3.5 Create DeleteConfirmationModal component
    - Use Radix UI Dialog from @/components/ui/dialog (install @radix-ui/react-dialog if needed)
    - Display clear warning message about permanent deletion
    - Show content title in modal for confirmation
    - Confirm button: trigger DELETE API call
    - Cancel button: close modal without action
    - Show loading state during deletion (disable buttons, show spinner)
    - Display error message if deletion fails
    - Close modal and refresh page on success
    - Match existing modal patterns and styling
  - [x] 3.6 Create profile page at /app/profile/[userId]/page.tsx
    - Implement as Server Component
    - Fetch user data from GET /api/users/[userId]
    - Fetch user content from GET /api/users/[userId]/content
    - Get current session user with getCurrentUser() from /lib/auth/session.ts
    - Determine isOwner by comparing userId with session.user.id
    - Render ProfileHeader with user data
    - Render ContentList with content and isOwner flag
    - Handle 404 case: redirect to 404 page if user not found
    - Implement loading.tsx for loading state
    - Match page layout patterns from existing pages
  - [x] 3.7 Update ContentCard to include author profile links
    - Make author name clickable using Next.js Link
    - Link to /profile/[authorId] using author.id
    - Add hover state for author name
    - Ensure author data is populated (from Task 2.5)
  - [x] 3.8 Update ContentMetadataSidebar to include author profile link
    - Make author name/avatar clickable
    - Link to /profile/[authorId]
    - Match styling patterns from ContentCard changes
  - [x] 3.9 Ensure profile UI component tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify critical component behaviors work
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- Profile page displays at /profile/[userId] with user info and content
- Edit/delete buttons only visible on own profile
- Delete confirmation modal works with proper warning
- Author names link to profile pages throughout app
- List view format used for content display
- Responsive design matches existing pages
- Loading and error states handled properly

### Frontend - Content Edit Page

#### Task Group 4: Content Edit Page
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 2

- [x] 4.0 Complete content edit page
  - [x] 4.1 Write 2-8 focused tests for edit page
    - Limit to 2-8 highly focused tests maximum
    - Test critical behaviors: form pre-populates with existing data, successful update redirects to profile, ownership validation prevents unauthorized access, file upload works
    - Skip exhaustive testing of all validation scenarios and edge cases
  - [x] 4.2 Create edit page at /app/content/[contentId]/edit/page.tsx
    - Implement as Client Component ('use client')
    - Fetch existing content data from GET /api/content/[contentId]
    - Verify ownership on server before rendering (use session check)
    - Return 403 error if not owner
    - Return 404 if content not found
    - Pass existing content data to EditForm component
  - [x] 4.3 Create EditForm component
    - Use React Hook Form with zodResolver
    - Reuse validation schema from /app/submit/page.tsx
    - Pre-populate form fields with existing content data
    - Support file upload for replacing thumbnail/media
    - Handle file upload with existing patterns from /lib/utils/fileUpload.ts
    - Submit PATCH request to /api/content/[contentId]
    - Show loading state during submission
    - Display validation errors from API
    - On success: redirect to /profile/[userId] or /content/[contentId]
    - On error: display error message and keep form data
  - [x] 4.4 Implement form field components
    - Reuse Input, Textarea, Button from @/components/ui
    - Reuse form field patterns from submit page
    - Include all content fields: title, description, tags, type, url, thumbnail
    - Support optional file replacement (show current file, allow upload)
    - Match styling and layout from submit page
  - [x] 4.5 Add authorization guard for edit route
    - Check session and content ownership on server
    - Redirect to /login if not authenticated
    - Show 403 error page if not owner
    - Handle loading state while checking auth
  - [x] 4.6 Ensure edit page tests pass
    - Run ONLY the 2-8 tests written in 4.1
    - Verify form pre-population and submission work
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 4.1 pass
- Edit page at /content/[contentId]/edit pre-populates with existing data
- Form validation matches submit page
- File replacement works correctly
- Ownership validated on server and client
- Successful edit redirects to appropriate page
- Error states handled gracefully

### Testing & Quality Assurance

#### Task Group 5: Integration Testing & Gap Analysis
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-4

- [x] 5.0 Review existing tests and fill critical gaps only
  - [x] 5.1 Review tests from Task Groups 1-4
    - Review the 2-8 tests written by api-engineer (Tasks 1.1 and 2.1)
    - Review the 2-8 tests written by ui-designer (Tasks 3.1 and 4.1)
    - Total existing tests: approximately 8-32 tests
  - [x] 5.2 Analyze test coverage gaps for THIS feature only
    - Identify critical end-to-end user workflows lacking test coverage
    - Profile viewing flow: view any user's profile
    - Content editing flow: edit own content end-to-end
    - Content deletion flow: delete with confirmation and file cleanup
    - Authorization flows: prevent unauthorized edit/delete
    - Focus ONLY on gaps related to this spec's feature requirements
    - Do NOT assess entire application test coverage
    - Prioritize integration tests over additional unit tests
  - [x] 5.3 Write up to 10 additional strategic tests maximum
    - Add maximum of 10 new tests to fill identified critical gaps
    - Focus on end-to-end workflows and integration points
    - Test profile page rendering with real data flow
    - Test edit workflow from page load through submission
    - Test delete workflow including file deletion verification
    - Test authorization: unauthorized users cannot edit/delete
    - Test author profile links throughout app
    - Do NOT write comprehensive coverage for all scenarios
    - Skip performance tests, accessibility tests, and minor edge cases
  - [x] 5.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's feature
    - Expected total: approximately 18-42 tests maximum
    - Tests should cover: API endpoints, UI components, edit page, integration workflows
    - Verify all critical user workflows pass
    - Do NOT run the entire application test suite
    - Fix any failing tests before marking complete

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 18-42 tests total)
- Critical user workflows are covered by integration tests
- No more than 10 additional tests added by testing-engineer
- Profile viewing, content editing, and content deletion workflows verified
- Authorization checks validated through tests
- Testing focused exclusively on this spec's feature requirements

## Execution Order

Recommended implementation sequence:
1. API Layer - User Profile Endpoints (Task Group 1) - Foundation for profile pages
2. API Layer - Content Management Endpoints (Task Group 2) - Enable edit/delete functionality
3. Frontend - Profile Page & Components (Task Group 3) - User-facing profile interface
4. Frontend - Content Edit Page (Task Group 4) - Content editing interface
5. Testing & Quality Assurance (Task Group 5) - Integration testing and gap filling

## Notes

### Reusable Components & Patterns
- **ContentCard**: Reuse from explore page, adapt for list view
- **EmptyState**: Use for empty content lists
- **Form components**: Reuse Input, Textarea, Button from @/components/ui
- **Avatar**: Use Avatar, AvatarFallback from @/components/ui/avatar
- **Card**: Use Card, CardHeader, CardContent from @/components/ui/card
- **Dialog**: Use Radix UI Dialog for delete confirmation modal
- **Authentication**: Use getCurrentUser() from /lib/auth/session.ts
- **File upload**: Follow patterns from /lib/utils/fileUpload.ts
- **API structure**: Follow patterns from /app/api/content/[id]/route.ts
- **Form validation**: Reuse Zod schemas and React Hook Form patterns from /app/submit/page.tsx

### Key Technical Decisions
- **Hard delete**: Remove database records AND physical files from /public/uploads
- **List view**: Use list layout (not grid) for content on profile pages
- **Server components**: Use Server Components for profile page (data fetching)
- **Client components**: Use Client Components for forms and interactive elements (edit page, modals)
- **Ownership validation**: Check on both client (UI) and server (API) for security
- **File deletion**: Log errors but don't fail request if files already deleted
- **Pagination**: Default to 10 items per page, max 50 per page

### Testing Philosophy
- Each task group writes 2-8 focused tests for critical behaviors only
- Test verification runs ONLY newly written tests, not entire suite
- Testing-engineer adds maximum 10 tests to fill critical gaps
- Total expected tests: 18-42 tests maximum for this entire feature
- Focus on user workflows and integration points, not exhaustive coverage

### Out of Scope
- Profile editing (username, avatar, bio changes)
- Following/followers system
- Private/draft content visibility
- Content filtering or sorting on profile page
- Soft delete functionality
- Content statistics beyond basic count
- Activity history beyond submissions
- Social features (likes, comments, shares)
- Profile customization or themes
