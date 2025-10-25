# Spec Requirements: Content Submission System

## Initial Description
Feature #2 from the roadmap: Content Submission System.

Build end-to-end submission flow with form validation (React Hook Form + Zod), file upload handling for PPT/PDF files, external link storage, MongoDB schema for content metadata (title, description, type, tags, date, author), and success confirmation page.

This feature enables FrontHub users (Ekino Front-End developers) to contribute their presentations, PDFs, and external links to the centralized knowledge platform, making their work discoverable and reusable by the entire team.

## Requirements Discussion

### First Round Questions

**Q1: File Storage Solution**
For this MVP, should we use:
- Option A: Local filesystem storage in `/public/uploads` (simpler, good for development and initial testing)
- Option B: Implement cloud storage (AWS S3 or similar) from the start (production-ready but more complex)

I'm assuming Option A for the MVP with the understanding that we'll migrate to cloud storage later (as outlined in Feature #9 in the roadmap)?

**Answer:** Option A - Local filesystem storage in `/public/uploads` (simpler for MVP)

---

**Q2: Thumbnail Generation**
For the content preview thumbnails, should we:
- Option A: Generate actual thumbnails from uploaded PPT/PDF files using libraries like pdf-lib or sharp (better UX but adds complexity)
- Option B: Use simple placeholder icons for all content types initially (faster to implement, thumbnail generation becomes a future enhancement)

I'm leaning toward Option B for the MVP to keep scope focused on core submission functionality?

**Answer:** Option B - Use simple placeholder icons for ALL content types initially (thumbnail generation as future enhancement)

---

**Q3: Tag Storage Model**
For the tags system, should we:
- Option A: Store tags as a simple array of strings in the Content document (simpler, good for MVP)
- Option B: Create a separate Tags collection with references (enables tag analytics, autocomplete, and management)

I'm assuming Option A for MVP simplicity, with Option B as a potential enhancement if we want tag statistics and management later?

**Answer:** Option A - Simple array of strings in Content document

---

**Q4: Detail Page Scope**
You mentioned "success confirmation page" in the feature description. Should the success page:
- Option A: Just confirm submission and provide a CTA to submit more or return to dashboard (keeping detail page for Feature #4)
- Option B: Redirect to the newly created content's detail page (requires building at least a basic detail page now)

I'm assuming Option A to keep scope tight, with the detail page implementation saved for Feature #4 as planned in the roadmap?

**Answer:** Option A - Just create the route structure (`/content/:id`) and basic page shell

**Clarification:** Create the route structure and basic shell for the detail page, but no embedded viewer or full functionality yet. The success page will provide a "View Detail Page" CTA that links to this shell page.

---

**Q5: Error Handling Approach**
For file upload or validation errors, should we:
- Option A: Display error messages inline on the form page with specific field-level feedback
- Option B: Navigate to a separate error page with details and "try again" option

I'm assuming Option A (inline errors) as this is better UX for form submissions and follows modern web form patterns?

**Answer:** Option B - Show error messages directly on the form page without navigation (better UX)

**Note:** User confirmed inline error display on the form page itself, not a separate error page.

---

**Q6: Content Type Handling**
Should the user manually select content type (PPT/PDF/Link) or should we:
- Option A: Auto-detect type based on file extension or URL pattern
- Option B: Require explicit selection via radio buttons or dropdown

I'm thinking Option A (auto-detection) since the file extension clearly indicates type, making the form simpler?

**Answer:** Auto-detect content type from file extension or link (no manual selection required)

---

**Q7: File Upload Method**
For file uploads, should we implement:
- Option A: Simple file browse button (straightforward, less code)
- Option B: Drag-and-drop zone with browse fallback (better UX, uses react-dropzone)

I'm leaning toward Option A for MVP to reduce complexity, with drag-and-drop as a future enhancement?

**Answer:** Option A - Simple browse button (no drag & drop for MVP)

---

**Q8: File Upload + External Link Behavior**
If a user provides BOTH a file upload AND an external link, should we:
- Option A: Accept both and store both (link as supplementary resource)
- Option B: Require only ONE (either file OR link, not both)
- Option C: File upload takes priority; ignore external link if both provided

I'm thinking Option C might make sense - prioritize uploaded content over external links if both are provided?

**Answer:** Option C - File upload takes priority if both are provided

**Clarification:** Either file upload OR external link is mandatory (one must be provided). If both are provided, store the file upload and ignore the external link.

---

**Q9: Exclusions and Scope Boundaries**
Are there any features from the full roadmap item that we should explicitly EXCLUDE from this initial implementation? For example:
- Draft saving functionality
- Batch/multi-file upload
- Content moderation/approval workflow
- Edit content functionality (saved for Feature #6)
- Thumbnail generation (saved for future)

Should we keep this strictly focused on the "happy path" submission flow?

**Answer:** Yes, exclude all listed items. Keep this strictly focused on the happy path submission flow.

**Explicitly Out of Scope:**
- Draft saving functionality
- Batch/multi-file upload
- Content moderation/approval workflow
- Edit content functionality (Feature #6)
- Automatic thumbnail generation
- Full detail page implementation (Feature #4)

---

### Existing Code Reuse

**Similar Features Identified:**
- **Authentication Forms:** User confirmed to follow the existing signin/signup form patterns for consistency
- **Feature #1 (Authentication & User Management):** Completed authentication system with NextAuth.js, user profiles, and protected routes

**Components to Potentially Reuse:**
- Form styling and structure from authentication pages
- Error display patterns from signin/signup forms
- Protected route middleware
- User session handling

**Backend Logic to Reference:**
- NextAuth.js session management
- MongoDB user schema and connection patterns
- Existing API error handling utilities

---

### Follow-up Questions

None required. All clarifications provided in the first round of questions.

---

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
Not applicable - no visual files were found in the `/planning/visuals/` directory.

---

## Requirements Summary

### Functional Requirements

#### Form Structure and Fields

**Route:** `/submit` or `/content/submit` (protected route, authentication required)

**Form Fields:**
1. **Title** (Optional)
   - Text input
   - No character limit specified
   - Can be left empty (will use filename as fallback if empty)

2. **Description** (Optional)
   - Textarea
   - No character limit specified
   - Can be left empty

3. **File Upload OR External Link** (One Required)
   - File upload: Browse button for PPT, PPTX, PDF files
   - External link: Text input for URLs
   - At least one must be provided (validation rule)
   - If both provided: file upload takes priority, external link ignored

4. **Tags** (Optional)
   - Multi-select input with autocomplete
   - Suggest existing tags as user types
   - No limit on number of tags
   - Tags stored as array of strings
   - Case-insensitive matching

5. **Date** (Auto-generated)
   - Automatically set to submission timestamp
   - Not user-editable
   - Stored as `submittedAt` in database

6. **Author** (Auto-associated)
   - Automatically linked to logged-in user
   - Retrieved from NextAuth.js session
   - Stored as ObjectId reference to User collection

#### File Upload Specifications

**Accepted File Types:**
- PPT (PowerPoint)
- PPTX (PowerPoint XML)
- PDF (Portable Document Format)

**File Size Limit:**
- Maximum: 50MB per file
- Validation on both client-side and server-side

**Upload Implementation:**
- Simple browse button (no drag-and-drop in MVP)
- No progress bar - show "uploading..." or "submitting..." status text
- Client-side validation before upload
- Server-side validation upon receipt

**File Storage:**
- Location: `/public/uploads` directory
- Naming: UUID-based filenames to prevent collisions
- Store original filename in database for display
- Store file size in bytes in database

**Error Handling for Files:**
- Invalid file type: Show error message next to file input
- File too large: Show error message with size limit
- Upload failure: Show error message and allow retry
- All errors displayed inline on form page (no navigation away)

#### External Link Handling

**Link Validation:**
- Validate URL format only (no deep validation)
- Must start with http:// or https://
- Use Zod schema for format validation
- Store as plain string in database

**Link Storage:**
- Store in `externalUrl` field in Content document
- No need to check if link is accessible/active in MVP
- Content type detected as 'link'

#### Content Type Detection

**Auto-detection Logic:**
- For files: Detect from file extension
  - .ppt or .pptx → type: 'presentation'
  - .pdf → type: 'pdf'
- For external links: type: 'link'
- No manual selection required from user

#### Thumbnail Handling

**MVP Approach:**
- Use placeholder icons for all content types
- Icon per content type:
  - Presentation icon for PPT/PPTX
  - PDF icon for PDF files
  - Link/external icon for external links
- Use Lucide React icons (per tech stack)
- Actual thumbnail generation deferred to future enhancement

#### Validation Rules

**Client-Side Validation:**
- Validate on blur for individual fields
- Real-time feedback as user interacts with form
- File type and size validation before upload attempt
- URL format validation for external links
- Ensure at least one of (file upload OR external link) is provided
- Display field-specific error messages inline

**Server-Side Validation:**
- Validate all inputs using Zod schemas
- Re-validate file type and size
- Re-validate URL format
- Validate authentication token
- Check file system permissions before saving
- Return structured error responses per API standards

**Validation Error Display:**
- Show errors directly on form page (no separate error page)
- Field-level error messages appear next to/below each field
- Use consistent error styling from authentication forms
- Errors persist until user corrects the field

#### Success Flow

**On Successful Submission:**
1. Save file to `/public/uploads` (if file provided)
2. Create Content document in MongoDB with all metadata
3. Redirect to success confirmation page: `/submit/success` (or similar route)

**Success Page Elements:**
- Confirmation message: "Your content has been submitted successfully!"
- Show submitted content title (or filename if no title provided)
- Two Call-to-Action buttons:
  - "Submit New Content" → Returns to `/submit` form
  - "View Detail Page" → Navigates to `/content/:id` (basic shell)

**Detail Page (Basic Shell):**
- Route structure: `/content/:id`
- Minimal implementation for MVP
- Display basic metadata (title, description, author, date)
- Placeholder for embedded viewer (not functional in MVP)
- Full implementation deferred to Feature #4

#### Authentication and Authorization

**Protected Route:**
- Submission form requires authentication
- Use NextAuth.js session verification
- Redirect unauthenticated users to login
- Auto-associate submission with logged-in user

**User Association:**
- Retrieve user ID from NextAuth.js session
- Store as `author` field (ObjectId reference)
- No ability to submit on behalf of others
- User must be logged in to access form

### Reusability Opportunities

**Existing Patterns to Follow:**
1. **Form Structure:** Replicate authentication form patterns (signin/signup)
2. **Error Display:** Use same error message styling and positioning
3. **Protected Routes:** Apply existing authentication middleware
4. **Session Handling:** Use established NextAuth.js patterns
5. **Form Validation:** Follow React Hook Form + Zod patterns from Feature #1

**Code References:**
- Authentication forms: `/app/(auth)/signin` and `/app/(auth)/signup`
- Protected route middleware: Existing implementation from Feature #1
- MongoDB connection and user schema patterns
- API error handling utilities

### Scope Boundaries

**In Scope:**
- Submission form with all specified fields
- File upload for PPT, PPTX, PDF files to local filesystem
- External link storage
- Content type auto-detection
- Client and server-side validation with Zod
- Error handling and display (inline on form)
- Success confirmation page with CTAs
- Basic detail page route and shell
- MongoDB Content schema creation
- Authentication-protected route
- Tag autocomplete from existing tags
- Author auto-association

**Out of Scope (Explicitly Excluded):**
- Draft saving functionality
- Batch/multi-file upload
- Content moderation or approval workflow
- Edit/update content functionality (Feature #6)
- Delete content functionality (Feature #6)
- Automatic thumbnail generation
- Full detail page with embedded viewer (Feature #4)
- Download functionality (Feature #4)
- View tracking (Feature #7)
- Like/comment functionality (Feature #7)
- Cloud storage migration (Feature #9)
- Drag-and-drop file upload
- Upload progress bars
- Link accessibility validation
- Content preview before submission

### Technical Considerations

#### Technology Stack Compliance

**Frontend:**
- **Framework:** Next.js 14+ with App Router
- **Language:** TypeScript
- **Form Library:** React Hook Form
- **Validation:** Zod schemas
- **UI Components:** shadcn/ui components
- **Icons:** Lucide React
- **Styling:** Tailwind CSS

**Backend:**
- **API Routes:** Next.js App Router API routes (`app/api/`)
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** NextAuth.js (Auth.js)
- **File Storage:** Local filesystem (`/public/uploads`)

**Validation Strategy:**
- Zod schemas for both client and server validation
- Validate on blur (client-side) and on submit (both sides)
- Consistent error response format per API standards

#### MongoDB Schema Requirements

**Content Schema:**
```typescript
{
  _id: ObjectId,
  title: string (optional, defaults to filename if empty),
  description: string (optional),
  type: 'presentation' | 'pdf' | 'link' (auto-detected, required),
  tags: string[] (array of strings, optional, default: []),
  submittedAt: Date (auto-generated, required),
  author: ObjectId (ref: User, required, from session),
  fileUrl: string (for uploaded files, optional),
  externalUrl: string (for linked content, optional),
  fileName: string (original filename, optional),
  fileSize: number (in bytes, optional),
  viewCount: number (default: 0, for future Feature #4),
  likeCount: number (default: 0, for future Feature #7),
  likedBy: ObjectId[] (refs: User, default: [], for future Feature #7),
  downloadCount: number (default: 0, for future Feature #4),
  createdAt: Date (Mongoose timestamp),
  updatedAt: Date (Mongoose timestamp)
}
```

**Schema Validation Rules:**
- At least one of `fileUrl` or `externalUrl` must be present
- If `type` is 'link', `externalUrl` must be present
- If `type` is 'presentation' or 'pdf', `fileUrl` must be present
- `author` must reference existing User document
- `tags` must be array of non-empty strings
- `fileSize` must be positive integer if present

**Indexes:**
- Index on `title` for search (text index)
- Index on `tags` for filtering
- Index on `author` for user profile queries
- Index on `submittedAt` for sorting by date
- Text index on `description` for full-text search (future)

#### API Endpoints

**POST `/api/content/submit`**
- Create new content submission
- Protected route (requires authentication)
- Accepts multipart/form-data for file uploads
- Validates with Zod schema
- Saves file to `/public/uploads`
- Creates Content document in MongoDB
- Returns content ID and success response

**GET `/api/content/tags`**
- Fetch existing tags for autocomplete
- Protected route
- Returns array of unique tag strings
- Used by tag autocomplete in submission form

**Request/Response Format:**
- Follow API standards from `@agent-os/standards/backend/api.md`
- Success response: `{ success: true, data: { ... } }`
- Error response: `{ success: false, error: "message", errors: [...] }`
- HTTP status codes: 200 (success), 201 (created), 400 (validation error), 401 (auth required), 500 (server error)

#### Integration Points

**NextAuth.js Integration:**
- Use `getServerSession()` to retrieve logged-in user
- Verify authentication before allowing form access
- Extract user ID from session for `author` field
- Redirect unauthenticated users to login page

**Existing User Schema:**
- Reference User collection via ObjectId
- Use established MongoDB connection patterns
- Follow existing Mongoose model conventions

**Protected Route Pattern:**
- Apply existing authentication middleware
- Consistent with Feature #1 implementation
- Server-side session verification

**Form Patterns from Feature #1:**
- Replicate form structure from signin/signup pages
- Use same error message styling
- Follow established validation display patterns
- Consistent button styling and spacing

#### File System Considerations

**Development vs Production:**
- MVP uses local filesystem (`/public/uploads`)
- Files publicly accessible via HTTP
- Future migration to cloud storage (Feature #9)
- No CDN in MVP

**File Management:**
- UUID-based naming to prevent collisions
- Store original filename in database
- No file deletion in MVP (deferred to Feature #6)
- Check disk space and permissions on upload

**Security Considerations:**
- Validate file types to prevent executable uploads
- Enforce 50MB size limit to prevent DoS
- Sanitize filenames before storage
- Store files outside application code directory

#### Error Handling Standards

**Follow Error Handling Best Practices:**
- Use centralized error handler from `@agent-os/standards/global/error-handling.md`
- Custom `ApiError` class for structured errors
- Handle Zod validation errors with field-level messages
- Handle Mongoose validation errors
- Handle file system errors (disk full, permissions)
- Return user-friendly error messages
- Log detailed errors server-side

**Error Scenarios:**
- Invalid file type
- File too large
- Invalid URL format
- Missing required field (file or link)
- Authentication failure
- Database connection error
- File system write error
- Duplicate filename collision

#### Validation Strategy

**Client-Side (React Hook Form + Zod):**
- Validate on blur for immediate feedback
- File type validation before upload
- File size validation before upload
- URL format validation
- Required field validation
- Display errors inline next to fields

**Server-Side (Zod + Mongoose):**
- Re-validate all inputs (never trust client)
- Validate authentication token
- Validate file type and size again
- Validate URL format again
- Ensure at least one of file or link provided
- Mongoose schema validation on save

**Zod Schema Structure:**
```typescript
const ContentSubmissionSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  file: z.instanceof(File)
    .refine(file => file.size <= 50 * 1024 * 1024, 'File too large (max 50MB)')
    .refine(file =>
      ['application/pdf',
       'application/vnd.ms-powerpoint',
       'application/vnd.openxmlformats-officedocument.presentationml.presentation']
      .includes(file.type),
      'Invalid file type (PPT, PPTX, PDF only)'
    )
    .optional(),
  externalUrl: z.string().url('Invalid URL format').optional(),
  tags: z.array(z.string()).optional(),
}).refine(data => data.file || data.externalUrl, {
  message: 'Either file upload or external link is required',
});
```

#### Styling and UX

**Consistency with Existing UI:**
- Use shadcn/ui components throughout
- Follow Tailwind CSS conventions from `@agent-os/standards/frontend/css.md`
- Replicate form layout from authentication pages
- Use Lucide React icons consistently
- Follow responsive design patterns

**Form UX:**
- Clear field labels and placeholders
- Inline validation feedback
- Loading states during submission
- Disabled submit button during upload
- Success message with clear CTAs
- Accessible form controls

**Accessibility:**
- Follow guidelines from `@agent-os/standards/frontend/accessibility.md`
- Proper label associations
- ARIA attributes for error messages
- Keyboard navigation support
- Screen reader friendly error announcements

#### Testing Considerations

**Test Coverage Areas:**
- Form validation (client and server)
- File upload success path
- External link submission success path
- Error handling for invalid files
- Error handling for invalid URLs
- Authentication requirement
- Author association
- Tag autocomplete functionality
- Success page rendering and navigation

**Testing Approach:**
- Jest + React Testing Library for component tests
- API route testing for backend
- Zod schema validation tests
- Mock file uploads for testing
- Mock NextAuth session for protected routes

---

## Technical Decisions Summary

1. **File Storage:** Local filesystem (`/public/uploads`) for MVP, cloud migration deferred to Feature #9
2. **Thumbnails:** Placeholder icons only, no generation in MVP
3. **Tag Storage:** Simple array of strings in Content document
4. **Detail Page:** Route structure and basic shell only, full implementation in Feature #4
5. **Error Handling:** Inline display on form page, no separate error page
6. **Content Type:** Auto-detected from file extension or link, no manual selection
7. **File Upload UI:** Simple browse button, no drag-and-drop in MVP
8. **File vs Link Priority:** File upload takes priority if both provided
9. **Form Patterns:** Follow existing authentication form patterns for consistency
10. **Validation:** Client-side on blur + server-side on submit with Zod schemas

---

## Dependencies and Prerequisites

**Required for Implementation:**
- Feature #1 (Authentication & User Management) must be completed
- NextAuth.js configured and functional
- MongoDB connection established
- User schema and model available
- Protected route middleware available

**Environment Setup:**
- `/public/uploads` directory created with write permissions
- MongoDB connection string configured
- NextAuth.js environment variables set
- File size limit configuration

---

## Success Criteria

**Definition of Done:**
1. User can access submission form at `/submit` (authenticated only)
2. User can upload PPT/PPTX/PDF files up to 50MB
3. User can provide external links instead of files
4. User can add optional title and description
5. User can add tags with autocomplete from existing tags
6. Client-side validation provides immediate feedback
7. Server-side validation prevents invalid submissions
8. File uploads save to `/public/uploads` with UUID names
9. Content metadata saves to MongoDB Content collection
10. Author automatically associated with logged-in user
11. Submission timestamp automatically recorded
12. Successful submission redirects to success page
13. Success page displays confirmation and CTAs
14. "View Detail Page" CTA navigates to basic detail page shell
15. Error messages display inline on form page
16. Invalid file types show appropriate error messages
17. Invalid URLs show appropriate error messages
18. Form follows styling patterns from authentication pages

**Quality Requirements:**
- Form is responsive and accessible
- Error messages are clear and actionable
- File upload provides feedback during processing
- Code follows all standards in `@agent-os/standards/`
- MongoDB schema includes proper validation and indexes
- API endpoints follow RESTful conventions
- Zod schemas are properly structured and reusable

---

## Future Enhancements (Out of Current Scope)

These items are explicitly deferred to future features:

1. **Draft Saving** - Allow users to save submissions as drafts
2. **Batch Upload** - Upload multiple files at once
3. **Content Moderation** - Admin approval workflow
4. **Edit Content** - Modify submitted content (Feature #6)
5. **Delete Content** - Remove submitted content (Feature #6)
6. **Full Detail Page** - Embedded viewers, download, engagement (Feature #4)
7. **Thumbnail Generation** - Auto-generate preview thumbnails
8. **Cloud Storage** - Migrate from local filesystem to S3/Cloudinary (Feature #9)
9. **Drag-and-Drop** - Enhanced file upload UX
10. **Upload Progress** - Progress bars for file uploads
11. **Link Validation** - Check if external links are accessible
12. **Content Preview** - Preview before submission
13. **Search Integration** - Full-text search (Feature #5)
14. **View Tracking** - Count and track views (Feature #7)
15. **Engagement Features** - Likes, comments (Feature #7)

---

## Notes

- This feature represents the second major milestone in the FrontHub roadmap
- Core submission flow enables content contribution, which is fundamental to the platform's value proposition
- Keeping MVP scope focused on happy path ensures timely delivery
- Many advanced features are intentionally deferred to later roadmap items
- File storage approach will require migration in Feature #9 for production deployment
- Detail page will be fully implemented in Feature #4 with embedded viewers
- Content management (edit/delete) will be added in Feature #6
- This feature unblocks Features #3 (Dashboard), #4 (Detail Page), and #5 (Explore)
