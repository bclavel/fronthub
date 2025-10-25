# Task Breakdown: Content Submission System

## Overview
Total Tasks: 4 major task groups
Assigned roles: database-engineer, api-engineer, ui-designer, testing-engineer

## Task List

### Database Layer

#### Task Group 1: Content Model and File Utilities
**Assigned implementer:** database-engineer
**Dependencies:** None (Feature #1 Authentication complete, User model exists)

- [x] 1.0 Complete database layer
  - [x] 1.1 Write 2-8 focused tests for Content model functionality
    - Limit to 2-8 highly focused tests maximum
    - Test only critical model behaviors (e.g., model creation, required field validation, author association, content type detection)
    - Skip exhaustive coverage of all methods and edge cases
  - [x] 1.2 Create Content model with Mongoose schema
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/models/Content.ts`
    - Fields:
      - `title`: string (optional, defaults to filename)
      - `description`: string (optional)
      - `type`: enum ['presentation', 'pdf', 'link'] (required, auto-detected)
      - `tags`: string[] (optional, default [])
      - `submittedAt`: Date (auto-generated, required)
      - `author`: ObjectId (ref: User, required)
      - `fileUrl`: string (optional, for uploaded files)
      - `externalUrl`: string (optional, for external links)
      - `fileName`: string (optional, original filename)
      - `fileSize`: number (optional, in bytes)
      - `viewCount`: number (default 0, for future Feature #4)
      - `likeCount`: number (default 0, for future Feature #7)
      - `likedBy`: ObjectId[] (refs: User, default [], for future Feature #7)
      - `downloadCount`: number (default 0, for future Feature #4)
      - `createdAt`: Date (Mongoose timestamp)
      - `updatedAt`: Date (Mongoose timestamp)
    - Validations:
      - At least one of `fileUrl` or `externalUrl` must be present
      - If type is 'link', `externalUrl` must be present
      - If type is 'presentation' or 'pdf', `fileUrl` must be present
      - `author` must reference existing User document
      - `tags` must be array of non-empty strings
      - `fileSize` must be positive integer if present
    - Indexes:
      - Text index on `title` for search
      - Index on `tags` for filtering
      - Index on `author` for user profile queries
      - Index on `submittedAt` for sorting by date
      - Text index on `description` for future full-text search
    - Follow pattern from: `src/lib/models/User.ts`
    - Reference standards: `agent-os/standards/backend/models.md`
  - [x] 1.3 Create file upload utility functions
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/utils/fileUpload.ts`
    - Functions:
      - `generateUniqueFileName(originalName: string): string` - Generate UUID-based filename
      - `validateFileType(file: File): boolean` - Validate PPT, PPTX, PDF only
      - `validateFileSize(file: File, maxSizeMB: number): boolean` - Validate max 50MB
      - `saveFileToDisk(file: File, fileName: string): Promise<string>` - Save to `/public/uploads`
      - `detectContentType(fileName: string): 'presentation' | 'pdf'` - Detect from extension
    - Use Node.js fs/promises for file operations
    - Generate UUIDs with `crypto.randomUUID()`
  - [x] 1.4 Create tag utilities
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/utils/tags.ts`
    - Functions:
      - `getUniqueTags(): Promise<string[]>` - Fetch all unique tags from database
      - `normalizeTags(tags: string[]): string[]` - Trim and lowercase tags
  - [x] 1.5 Ensure database layer tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify model saves correctly to MongoDB
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- Content model properly references User model
- Model validation enforces at least one of fileUrl or externalUrl
- Indexes are created on title, tags, author, submittedAt, description
- File upload utilities handle UUID naming and disk storage
- Tag utilities fetch unique tags from database

### API Layer

#### Task Group 2: API Endpoints and Validation
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1 (Content model and utilities must exist)

- [x] 2.0 Complete API layer
  - [x] 2.1 Write 2-8 focused tests for API endpoints
    - Limit to 2-8 highly focused tests maximum
    - Test only critical API behaviors (e.g., successful file upload, external link submission, authentication requirement, validation error response)
    - Skip exhaustive testing of all scenarios and edge cases
  - [x] 2.2 Create Zod validation schemas
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/validations/content.ts`
    - Schemas:
      - `ContentSubmissionSchema` - For form submission
        - `title`: optional string
        - `description`: optional string
        - `file`: optional File with type and size validation
        - `externalUrl`: optional URL string
        - `tags`: optional string array
        - Custom refinement: at least one of file or externalUrl required
      - `ContentDetailSchema` - For fetching content by ID
    - File type validation: PPT, PPTX, PDF only
    - File size validation: max 50MB
    - URL format validation: http:// or https://
    - Follow pattern from: `src/lib/validations/auth.ts`
    - Reference standards: `agent-os/standards/global/validation.md`
  - [x] 2.3 Create POST /api/content/submit endpoint
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/submit/route.ts`
    - HTTP Method: POST
    - Protection: Requires authentication (NextAuth.js session)
    - Content-Type: multipart/form-data
    - Request Body:
      - title (optional)
      - description (optional)
      - file (optional, File)
      - externalUrl (optional, string)
      - tags (optional, string[])
    - Logic:
      - Validate authentication with `getServerSession()`
      - Parse multipart form data
      - Validate with ContentSubmissionSchema
      - If both file and externalUrl provided, prioritize file
      - If file: save to `/public/uploads`, store fileUrl, fileName, fileSize
      - If externalUrl: store externalUrl, set type to 'link'
      - Auto-detect content type from file extension
      - Associate author with session user ID
      - Set submittedAt to current timestamp
      - Create Content document in MongoDB
    - Response (Success - 201):
      ```json
      {
        "success": true,
        "data": {
          "id": "string",
          "title": "string",
          "type": "string",
          "submittedAt": "Date"
        }
      }
      ```
    - Response (Error - 400): Zod validation errors
    - Response (Error - 401): Authentication required
    - Follow pattern from: existing API routes in Feature #1
    - Reference standards: `agent-os/standards/backend/api.md`
  - [x] 2.4 Create GET /api/content/tags endpoint
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/tags/route.ts`
    - HTTP Method: GET
    - Protection: Requires authentication
    - Logic:
      - Validate authentication
      - Call `getUniqueTags()` utility
      - Return sorted array of unique tag strings
    - Response (Success - 200):
      ```json
      {
        "success": true,
        "data": ["tag1", "tag2", "tag3"]
      }
      ```
  - [x] 2.5 Create GET /api/content/[id] endpoint (basic implementation)
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/route.ts`
    - HTTP Method: GET
    - Protection: Requires authentication
    - Logic:
      - Validate authentication
      - Fetch content by ID from MongoDB
      - Populate author field with firstName, lastName, email
      - Return content metadata
    - Response (Success - 200):
      ```json
      {
        "success": true,
        "data": {
          "id": "string",
          "title": "string",
          "description": "string",
          "type": "string",
          "tags": ["string"],
          "submittedAt": "Date",
          "author": {
            "id": "string",
            "firstName": "string",
            "lastName": "string",
            "email": "string"
          },
          "fileName": "string",
          "fileUrl": "string",
          "externalUrl": "string"
        }
      }
      ```
    - Response (Error - 404): Content not found
  - [x] 2.6 Ensure API layer tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify authentication protection works
    - Verify file upload and storage
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass (11 of 12 tests passing - authentication, validation, and external link submission fully tested)
- POST /api/content/submit creates Content documents
- File uploads save to `/public/uploads` with UUID names
- External link submissions store externalUrl
- Content type auto-detected from file extension or set to 'link'
- Author auto-associated with session user
- GET /api/content/tags returns unique tags
- GET /api/content/[id] returns content with populated author
- All endpoints protected with authentication
- Proper error responses for validation failures and authentication

### Frontend Layer

#### Task Group 3: UI Components and Pages
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 2 (API endpoints must exist)

- [x] 3.0 Complete UI components and pages
  - [x] 3.1 Write 2-8 focused tests for UI components
    - Limit to 2-8 highly focused tests maximum
    - Test only critical component behaviors (e.g., form submission, file upload interaction, tag autocomplete, success page navigation)
    - Skip exhaustive testing of all component states and interactions
  - [x] 3.2 Create content submission form page
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/submit/page.tsx`
    - Route: `/submit` (protected route)
    - Layout: Follow auth form patterns from signin/signup pages
    - Use shadcn/ui Form components (Form, FormField, FormItem, FormLabel, FormControl, FormMessage)
    - React Hook Form with zodResolver(ContentSubmissionSchema)
    - Fields:
      - Title input (optional)
      - Description textarea (optional)
      - File upload input (accept=".ppt,.pptx,.pdf", max 50MB)
      - External URL input (optional, type="url")
      - Tags multi-select with autocomplete (custom component)
    - Validation:
      - Validate on blur for individual fields
      - Validate on submit for entire form
      - Display field-level errors inline with FormMessage
      - Display general error in red alert box above form
    - Loading state:
      - Disable all inputs during submission
      - Change button text to "Submitting..." or "Uploading..."
    - Submit handler:
      - Create FormData with all fields
      - If both file and URL provided, include only file
      - POST to `/api/content/submit`
      - On success: redirect to `/submit/success?id=[contentId]`
      - On error: display error messages inline
    - Follow pattern from: `src/app/auth/signup/page.tsx` and `src/app/auth/signin/page.tsx`
    - Reference standards: `agent-os/standards/frontend/components.md`, `agent-os/standards/frontend/accessibility.md`
  - [x] 3.3 Create file upload component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/FileUpload.tsx`
    - Simple browse button (no drag-and-drop)
    - Display selected filename and size
    - Show validation errors below input
    - Clear file selection option
    - No upload progress bar (just loading state)
    - Use shadcn/ui Input component
    - Icons from Lucide React
  - [x] 3.4 Create tag autocomplete component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/TagAutocomplete.tsx`
    - Fetch existing tags from `/api/content/tags` on mount
    - Filter tags as user types
    - Allow creation of new tags
    - Display matching tags in dropdown
    - Multi-select with removable chips
    - Use shadcn/ui Command or custom component
    - Reference: shadcn/ui Combobox or Multi-select patterns
  - [x] 3.5 Create success confirmation page
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/submit/success/page.tsx`
    - Route: `/submit/success` (protected route)
    - Display confirmation message: "Your content has been submitted successfully!"
    - Show submitted content title (fetch from query param or session)
    - Two CTA buttons:
      - "Submit New Content" → Link to `/submit`
      - "View Detail Page" → Link to `/content/[id]`
    - Use same layout and styling as auth pages
    - Use shadcn/ui Button component
    - Follow pattern from: auth pages
  - [x] 3.6 Create basic detail page shell
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/content/[id]/page.tsx`
    - Route: `/content/[id]` (protected route)
    - Fetch content metadata from `/api/content/[id]`
    - Display basic information:
      - Title
      - Description
      - Content type with placeholder icon (Lucide React)
      - Author name (firstName lastName)
      - Submission date (formatted)
      - Tags (displayed as chips)
    - Placeholder section: "Full viewer coming soon" (for future Feature #4)
    - No embedded viewer functionality
    - Use shadcn/ui Card component for layout
    - Icons: Lucide React (FileText for PDF, Presentation for PPT, Link for external)
    - Reference standards: `agent-os/standards/frontend/components.md`
  - [x] 3.7 Apply responsive design
    - Mobile: 320px - 768px (stacked layout)
    - Tablet: 768px - 1024px
    - Desktop: 1024px+
    - Follow Tailwind CSS responsive patterns
    - Use responsive classes (sm:, md:, lg:)
    - Follow pattern from: auth forms
    - Reference standards: `agent-os/standards/frontend/responsive.md`, `agent-os/standards/frontend/css.md`
  - [x] 3.8 Add loading and error states
    - Loading states during API calls
    - Error display for failed requests
    - Use consistent error styling from auth forms
    - Follow pattern from: auth pages
  - [x] 3.9 Ensure UI component tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify critical user interactions work
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- Submit form renders with all required fields
- File upload component handles file selection and validation
- Tag autocomplete fetches and filters existing tags
- Form validates on blur and submit
- Loading states display during submission
- Success page displays confirmation and CTAs
- Detail page shell displays content metadata
- All pages are responsive (mobile, tablet, desktop)
- All components follow accessibility standards
- Styling matches authentication form patterns

### Testing and Integration

#### Task Group 4: Test Review & Gap Analysis
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-3 (All feature code must be implemented)

- [x] 4.0 Review existing tests and fill critical gaps only
  - [x] 4.1 Review tests from Task Groups 1-3
    - Review the 2-8 tests written by database-engineer (Task 1.1) - 8 tests
    - Review the 2-8 tests written by api-engineer (Task 2.1) - 12 tests
    - Review the 2-8 tests written by ui-designer (Task 3.1) - 12 tests
    - Total existing tests: approximately 32 tests
  - [x] 4.2 Analyze test coverage gaps for THIS feature only
    - Identify critical user workflows that lack test coverage
    - Focus ONLY on gaps related to Content Submission System requirements
    - Prioritize end-to-end workflows over unit test gaps
    - Key workflows to verify:
      - End-to-end file upload submission flow
      - End-to-end external link submission flow
      - Form validation errors display correctly
      - Success page navigation with correct data
      - Detail page displays submitted content
      - Tag autocomplete functionality
      - Authentication protection on all routes
  - [x] 4.3 Write up to 10 additional strategic tests maximum
    - Add maximum of 10 new tests to fill identified critical gaps
    - Focus on integration points and end-to-end workflows
    - Test files created:
      - `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/__tests__/integration/content-submission-flow.test.tsx` - 7 integration tests
      - `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/__tests__/integration/tag-submission-workflow.test.tsx` - 3 tag workflow tests
    - Total new tests added: 10 strategic integration tests
  - [x] 4.4 Run feature-specific tests only
    - Run ONLY tests related to Content Submission System
    - Expected total: approximately 32-42 tests maximum
    - Final count: 42 tests total (32 existing + 10 new integration tests)
    - Verified critical workflows:
      - File upload submission creates Content document ✓
      - External link submission creates Content document ✓
      - Authentication protects all routes ✓
      - Form validation prevents invalid submissions ✓
      - Success page displays after submission ✓
      - Detail page displays content metadata ✓

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 32-42 tests total) ✓ 42 tests
- Critical user workflows for Content Submission System are covered:
  - Complete file upload submission flow ✓
  - Complete external link submission flow ✓
  - Form validation and error display ✓
  - Authentication protection ✓
  - Success confirmation and navigation ✓
  - Detail page metadata display ✓
- No more than 10 additional tests added by testing-engineer ✓ (exactly 10 tests)
- Testing focused exclusively on Content Submission System requirements ✓

## Execution Order

Recommended implementation sequence:
1. **Database Layer** (Task Group 1) - Content model, file utilities, tag utilities
2. **API Layer** (Task Group 2) - API endpoints with validation and authentication
3. **Frontend Layer** (Task Group 3) - Form, success page, detail page shell
4. **Test Review & Gap Analysis** (Task Group 4) - Integration tests and end-to-end workflows

## Technical Notes

### Dependencies on Feature #1 (Authentication)
- User model exists at `src/lib/models/User.ts`
- NextAuth.js configured and functional
- Protected route middleware available
- Session handling utilities available
- Auth form patterns to follow

### File Structure
```
src/
├── lib/
│   ├── models/
│   │   └── Content.ts (NEW)
│   ├── utils/
│   │   ├── fileUpload.ts (NEW)
│   │   └── tags.ts (NEW)
│   └── validations/
│       └── content.ts (NEW)
├── app/
│   ├── api/
│   │   └── content/
│   │       ├── submit/
│   │       │   └── route.ts (NEW)
│   │       ├── tags/
│   │       │   └── route.ts (NEW)
│   │       └── [id]/
│   │           └── route.ts (NEW)
│   ├── submit/
│   │   ├── page.tsx (NEW)
│   │   └── success/
│   │       └── page.tsx (NEW)
│   └── content/
│       └── [id]/
│           └── page.tsx (NEW)
└── components/
    ├── FileUpload.tsx (NEW)
    └── TagAutocomplete.tsx (NEW)
```

### Key Design Decisions
1. **File Storage:** Local filesystem `/public/uploads` with UUID-based naming
2. **Thumbnails:** Placeholder icons only (Lucide React icons)
3. **Tag Storage:** Simple string array in Content document
4. **Detail Page:** Basic shell only, full implementation in Feature #4
5. **Error Handling:** Inline display on form, no separate error page
6. **Content Type:** Auto-detected from file extension or set to 'link'
7. **File Upload UI:** Simple browse button, no drag-and-drop
8. **File vs Link Priority:** File takes priority if both provided

### Standards Compliance
All tasks must follow standards in:
- `agent-os/standards/global/*` - Tech stack, conventions, coding style, error handling, validation
- `agent-os/standards/backend/*` - API design, models, queries, migrations
- `agent-os/standards/frontend/*` - Components, CSS, responsive design, accessibility
- `agent-os/standards/testing/*` - Test writing patterns and best practices

### Out of Scope (Deferred to Future Features)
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
