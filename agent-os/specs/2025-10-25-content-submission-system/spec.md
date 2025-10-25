# Specification: Content Submission System

## Goal
Enable FrontHub users to submit their presentations (PPT/PPTX), PDFs, and external links to the centralized knowledge platform, with form validation, file upload handling, and success confirmation.

## User Stories
- As a FrontHub user, I want to upload my presentations and PDFs so that my work can be shared with the team
- As a FrontHub user, I want to submit external links to content so that I can share resources I don't have files for
- As a FrontHub user, I want to add metadata (title, description, tags) to my submissions so that my content is discoverable
- As a FrontHub user, I want clear feedback on validation errors so that I can correct issues before submitting
- As a FrontHub user, I want confirmation after successful submission so that I know my content was saved

## Core Requirements

### Functional Requirements
- Users can submit content via a protected form at `/submit`
- Users can upload PPT, PPTX, or PDF files (max 50MB)
- Users can provide external links instead of file uploads
- Users can add optional title, description, and tags to submissions
- Content type is auto-detected from file extension or link
- Form validates on blur (client-side) and submit (server-side)
- Successful submission redirects to success confirmation page
- Success page provides CTAs to submit more content or view detail page
- Author is automatically associated with logged-in user
- Submission timestamp is automatically recorded
- Tags autocomplete from existing tags in the database

### Non-Functional Requirements
- Forms must be accessible (WCAG 2.1 Level AA)
- File uploads limited to 50MB to prevent abuse
- Validation must occur on both client and server sides
- Error messages must be clear and field-specific
- Loading states must be displayed during file upload
- Form must follow responsive design patterns

## Visual Design
No mockups provided - follow existing authentication form patterns for visual consistency.

### Key UI Elements
- Form layout matching signup/signin pages
- Inline error messages next to fields
- Loading state with disabled inputs during submission
- Success confirmation page with heading and CTAs
- Basic detail page shell with metadata display

### Responsive Requirements
- Mobile-first design using Tailwind CSS
- Stacked layout on mobile, optimized spacing on desktop
- Touch-friendly file upload button
- Readable error messages on all screen sizes

## Reusable Components

### Existing Code to Leverage
**From Feature #1 (Authentication & User Management):**
- Form structure and layout from `/src/app/auth/signup/page.tsx` and `/src/app/auth/signin/page.tsx`
- shadcn/ui Form components (Form, FormField, FormItem, FormLabel, FormControl, FormMessage)
- shadcn/ui Input and Button components
- Error display pattern with red alert box, role="alert", aria-live="polite"
- React Hook Form + Zod validation pattern using zodResolver
- Loading state pattern with disabled inputs and button text change
- NextAuth.js session handling from `src/lib/auth/session.ts`
- MongoDB connection pattern from `src/lib/db/mongodb.ts`
- Mongoose model pattern from `src/lib/models/User.ts`
- Protected route middleware from `src/middleware.ts`

**Validation Patterns:**
- Zod schema structure from `src/lib/validations/auth.ts`
- Field-level validation with custom error messages
- Type inference using `z.infer<typeof Schema>`

**Styling Patterns:**
- Tailwind CSS responsive classes from auth forms
- Dark mode support with `dark:` variants
- Spacing using `space-y-4` and `sm:space-y-6`
- Text sizing and color conventions

### New Components Required
**Content Submission Form:**
- File upload input with type/size validation
- External link input with URL format validation
- Tag input with autocomplete functionality
- Multi-field form handling file OR link requirement
- File type auto-detection logic

**Success Page:**
- Confirmation message component
- Two-button CTA layout
- Content title display

**Basic Detail Page Shell:**
- Route structure at `/content/:id`
- Metadata display (title, description, author, date)
- Placeholder for future embedded viewer
- Full implementation deferred to Feature #4

**Content Model:**
- Mongoose schema for Content collection
- Validation rules and indexes
- Reference to User model for author

## Technical Approach

### Database

**Content Model Schema:**
```typescript
{
  title: string (optional, defaults to filename if empty),
  description: string (optional),
  type: 'presentation' | 'pdf' | 'link' (auto-detected, required),
  tags: string[] (array of strings, optional, default []),
  submittedAt: Date (auto-generated, required),
  author: ObjectId (ref: User, required),
  fileUrl: string (for uploaded files, optional),
  externalUrl: string (for linked content, optional),
  fileName: string (original filename, optional),
  fileSize: number (in bytes, optional),
  viewCount: number (default 0, for future Feature #4),
  likeCount: number (default 0, for future Feature #7),
  likedBy: ObjectId[] (refs: User, default [], for future Feature #7),
  downloadCount: number (default 0, for future Feature #4),
  createdAt: Date (Mongoose timestamp),
  updatedAt: Date (Mongoose timestamp)
}
```

**Validation Rules:**
- At least one of `fileUrl` or `externalUrl` must be present
- If `type` is 'link', `externalUrl` must be present
- If `type` is 'presentation' or 'pdf', `fileUrl` must be present
- `author` must reference existing User document
- `tags` must be array of non-empty strings
- `fileSize` must be positive integer if present

**Indexes:**
- Index on `title` (text index for search)
- Index on `tags` (for filtering)
- Index on `author` (for user profile queries)
- Index on `submittedAt` (for sorting by date)
- Text index on `description` (for future full-text search)

### API

**POST /api/content/submit**
- Purpose: Create new content submission
- Protection: Requires authentication (NextAuth.js session)
- Content-Type: multipart/form-data (for file uploads)
- Request Body:
  ```typescript
  {
    title?: string,
    description?: string,
    file?: File, // PPT, PPTX, or PDF
    externalUrl?: string, // http:// or https:// URL
    tags?: string[]
  }
  ```
- Response (Success - 201):
  ```typescript
  {
    success: true,
    data: {
      id: string,
      title: string,
      type: string,
      submittedAt: Date
    }
  }
  ```
- Response (Error - 400):
  ```typescript
  {
    success: false,
    errors: [
      { field: string, message: string }
    ]
  }
  ```
- Response (Error - 401):
  ```typescript
  {
    success: false,
    error: "Authentication required"
  }
  ```
- Validation:
  - Validate with Zod schema
  - Check file type (PPT, PPTX, PDF only)
  - Check file size (max 50MB)
  - Check URL format (if external link provided)
  - Ensure at least one of file or link provided
  - If both provided, file takes priority (ignore link)
- File Storage:
  - Save to `/public/uploads` directory
  - Generate UUID-based filename to prevent collisions
  - Store original filename in database
  - Store file size in bytes

**GET /api/content/tags**
- Purpose: Fetch existing tags for autocomplete
- Protection: Requires authentication
- Response (Success - 200):
  ```typescript
  {
    success: true,
    data: string[] // Array of unique tag strings
  }
  ```
- Logic:
  - Query all Content documents
  - Extract unique tags from `tags` field
  - Return sorted array

**GET /api/content/:id** (basic implementation)
- Purpose: Fetch content metadata for detail page shell
- Protection: Requires authentication
- Response (Success - 200):
  ```typescript
  {
    success: true,
    data: {
      id: string,
      title: string,
      description: string,
      type: string,
      tags: string[],
      submittedAt: Date,
      author: {
        id: string,
        firstName: string,
        lastName: string,
        email: string
      },
      fileName?: string,
      fileUrl?: string,
      externalUrl?: string
    }
  }
  ```
- Response (Error - 404):
  ```typescript
  {
    success: false,
    error: "Content not found"
  }
  ```

### Frontend

**Route Structure:**
- `/submit` - Content submission form (protected route)
- `/submit/success` - Success confirmation page (protected route)
- `/content/:id` - Basic detail page shell (protected route)

**Submission Form (/submit):**
- Use shadcn/ui Form components
- React Hook Form with Zod validation
- Fields:
  - Title (Input, optional)
  - Description (Textarea, optional)
  - File Upload (Input type="file", accept=".ppt,.pptx,.pdf")
  - External URL (Input type="url", optional)
  - Tags (Custom multi-select with autocomplete)
- Validation:
  - Title: optional, no max length
  - Description: optional, no max length
  - File: optional, validate type and size on change
  - External URL: optional, validate URL format with Zod
  - Ensure at least one of file or URL is provided
  - Validate on blur for individual fields
  - Validate on submit for entire form
- Error Display:
  - Show errors inline below each field using FormMessage
  - Show general error in red alert box above form
  - Use same error styling as auth forms
- Loading State:
  - Disable all inputs and submit button during upload
  - Change button text to "Submitting..." or "Uploading..."
- Submit Handler:
  - Create FormData with all fields
  - If both file and URL provided, include only file
  - POST to /api/content/submit
  - On success: redirect to /submit/success with content ID
  - On error: display error messages

**Success Page (/submit/success):**
- Display confirmation message
- Show submitted content title (or filename if no title)
- Two CTAs:
  - "Submit New Content" button → /submit
  - "View Detail Page" button → /content/:id
- Use same layout and styling as auth pages

**Detail Page Shell (/content/:id):**
- Fetch content metadata from /api/content/:id
- Display basic information:
  - Title
  - Description
  - Content type with placeholder icon
  - Author name
  - Submission date
  - Tags
- Placeholder section for embedded viewer (not functional)
- Note: "Full viewer coming soon"
- Full implementation deferred to Feature #4

**Tag Autocomplete Component:**
- Fetch existing tags from /api/content/tags on mount
- Filter tags as user types
- Allow creation of new tags
- Display matching tags in dropdown
- Multi-select with removable chips
- Use shadcn/ui Command or custom component

**File Upload Component:**
- Simple browse button (no drag-and-drop)
- Display selected filename and size
- Show validation errors below input
- Clear file selection option
- No upload progress bar (just loading state)

### Testing

**Form Validation Tests:**
- Test required field validation (at least one of file or URL)
- Test file type validation (PPT, PPTX, PDF only)
- Test file size validation (max 50MB)
- Test URL format validation
- Test Zod schema validation

**API Route Tests:**
- Test authenticated submission success path
- Test file upload and storage
- Test external link submission
- Test validation error responses
- Test authentication requirement (401 for unauthenticated)
- Test author association with session user
- Test file priority over URL when both provided

**Component Tests:**
- Test form rendering
- Test error message display
- Test loading state
- Test success page rendering
- Test tag autocomplete functionality
- Test file upload UI

**Integration Tests:**
- Test end-to-end submission flow
- Test success page navigation
- Test detail page data fetching

## Out of Scope

### Explicitly Excluded from This Feature
- Draft saving functionality
- Batch/multi-file upload
- Content moderation or approval workflow
- Edit content functionality (Feature #6)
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

## Success Criteria

### Acceptance Criteria
1. User can access submission form at `/submit` (authenticated users only)
2. User can upload PPT, PPTX, or PDF files up to 50MB
3. User can provide external links (http:// or https://)
4. User can add optional title and description
5. User can add tags with autocomplete from existing tags
6. Client-side validation provides immediate feedback on blur
7. Server-side validation prevents invalid submissions
8. File uploads save to `/public/uploads` with UUID-based names
9. Content metadata saves to MongoDB Content collection
10. Author is automatically associated with logged-in user
11. Submission timestamp is automatically recorded
12. Content type is auto-detected from file extension or link
13. If both file and link provided, file takes priority
14. Successful submission redirects to `/submit/success`
15. Success page displays confirmation and two CTAs
16. "View Detail Page" CTA navigates to `/content/:id`
17. Detail page displays basic metadata
18. Error messages display inline on form page (no navigation)
19. Invalid file types show appropriate error messages
20. Invalid URLs show appropriate error messages
21. Form follows styling patterns from authentication pages
22. Form is fully responsive and accessible

### Quality Requirements
- All code follows standards in `/agent-os/standards/`
- MongoDB schema includes proper validation and indexes
- API endpoints follow RESTful conventions and response format
- Zod schemas are properly structured and reusable
- Form is accessible with proper ARIA attributes
- Error messages are clear and actionable
- Loading states provide feedback during processing
- Code is well-documented with TypeScript types
- Unit tests cover validation logic
- Integration tests cover submission flow

## Future Enhancements

These items are explicitly deferred to future features:

1. **Draft Saving** - Allow users to save submissions as drafts before publishing
2. **Batch Upload** - Upload multiple files at once
3. **Content Moderation** - Admin approval workflow before content is published
4. **Edit Content** - Modify submitted content (Feature #6)
5. **Delete Content** - Remove submitted content (Feature #6)
6. **Full Detail Page** - Embedded viewers for PPT/PDF, download button, engagement metrics (Feature #4)
7. **Thumbnail Generation** - Auto-generate preview thumbnails from files
8. **Cloud Storage** - Migrate from local filesystem to S3/Cloudinary (Feature #9)
9. **Drag-and-Drop** - Enhanced file upload UX with drag-and-drop zone
10. **Upload Progress** - Progress bars for file uploads
11. **Link Validation** - Check if external links are accessible/active
12. **Content Preview** - Preview file or link before final submission
13. **Search Integration** - Full-text search across content (Feature #5)
14. **View Tracking** - Count and track content views (Feature #7)
15. **Engagement Features** - Likes, comments, favorites (Feature #7)
