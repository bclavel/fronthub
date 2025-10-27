# Task Breakdown: Content Detail Page

## Overview
Total Task Groups: 5
Assigned Implementers: api-engineer, ui-designer, testing-engineer

## Task List

### API Layer

#### Task Group 1: View Tracking API Endpoint
**Assigned implementer:** api-engineer
**Dependencies:** None

- [x] 1.0 Complete view tracking API endpoint
  - [x] 1.1 Write 2-8 focused tests for view tracking endpoint
    - Test view count increment for authenticated user
    - Test authentication requirement (401 response when not authenticated)
    - Test invalid content ID handling (400 response)
    - Test content not found handling (404 response)
    - Skip: Testing multiple increments, race conditions, edge cases
  - [x] 1.2 Create PATCH /api/content/[id]/view endpoint
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/view/route.ts`
    - Verify authentication using getServerSession (authOptions from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/auth/auth-config.ts`)
    - Return 401 if not authenticated
    - Validate ID format using mongoose.Types.ObjectId.isValid()
    - Return 400 if invalid ID
    - Connect to database using connectDB from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/db/mongodb.ts`
    - Use Content.findByIdAndUpdate with $inc operator to atomically increment viewCount
    - Return 404 if content not found
    - Return success response: { success: true, viewCount: number }
    - Follow error handling pattern from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/route.ts` lines 82-101
  - [x] 1.3 Ensure view tracking tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify view count increments correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- PATCH /api/content/[id]/view endpoint successfully increments viewCount
- Proper authentication and validation implemented
- Returns appropriate HTTP status codes (200, 401, 400, 404, 500)
- Response format matches existing API patterns

---

#### Task Group 2: Download Tracking and File Serving API Endpoint
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1

- [x] 2.0 Complete download tracking and file serving endpoint
  - [x] 2.1 Write 2-8 focused tests for download endpoint
    - Test download count increment and file serving for uploaded file
    - Test authentication requirement (401 response when not authenticated)
    - Test external link rejection (403 response with appropriate message)
    - Test file not found handling (404 response)
    - Test proper Content-Disposition and Content-Type headers
    - Skip: Testing file streaming performance, large file handling, concurrent downloads
  - [x] 2.2 Create POST /api/content/[id]/download endpoint
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/download/route.ts`
    - Verify authentication using getServerSession
    - Return 401 if not authenticated
    - Validate ID format
    - Fetch content by ID with Content.findById()
    - Return 404 if content not found
    - Return 403 if content has externalUrl (not a downloadable file)
    - Atomically increment downloadCount using Content.findByIdAndUpdate with $inc
    - Read file from disk using fs.readFile from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/public/uploads/`
    - Serve file with proper headers:
      - Content-Disposition: attachment; filename="[original fileName]"
      - Content-Type: application/octet-stream or appropriate MIME type
    - Return file as Response with proper headers
    - Follow file handling patterns from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/utils/fileUpload.ts`
  - [x] 2.3 Ensure download tracking tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify download count increments and file is served
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- POST /api/content/[id]/download endpoint successfully increments downloadCount
- File is served with proper headers for browser download
- External links return 403 with clear error message
- Proper authentication and validation implemented
- Returns appropriate HTTP status codes (200, 401, 403, 404, 500)

---

#### Task Group 3: PPTX to PDF Conversion API Endpoint
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 2

- [x] 3.0 Complete PPTX to PDF server-side conversion endpoint
  - [x] 3.1 Research and select PPTX to PDF conversion library
    - Evaluate options: libreoffice-convert, pdf-lib with officegen, or cloudconvert
    - Prefer open-source, actively maintained libraries with good documentation
    - Check GitHub activity and npm download stats
    - Document selected library and rationale in code comments
  - [x] 3.2 Install selected conversion library
    - Use pnpm to install chosen library and type definitions
    - Update package.json
  - [x] 3.3 Write 2-8 focused tests for PPTX conversion endpoint
    - Test successful PPTX to PDF conversion with valid fileUrl
    - Test authentication requirement (401 response)
    - Test invalid fileUrl handling
    - Test file not found handling
    - Skip: Testing conversion quality, performance, various PPTX formats
  - [x] 3.4 Create POST /api/content/convert-pptx endpoint
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/convert-pptx/route.ts`
    - Verify authentication using getServerSession
    - Validate request body with Zod schema: { fileUrl: z.string().min(1) }
    - Extract file path from fileUrl (remove /uploads/ prefix)
    - Read PPTX file from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/public/uploads/`
    - Convert PPTX to PDF using selected library
    - Generate cache key using original filename without extension
    - Save converted PDF to `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/public/uploads/converted/`
    - Create /converted/ directory if it doesn't exist (use fs.mkdir with recursive: true)
    - Return response: { success: true, pdfUrl: string } where pdfUrl is /uploads/converted/[cacheKey].pdf
    - Implement error handling for conversion failures
    - Follow API response patterns from existing endpoints
  - [x] 3.5 Add caching logic to avoid re-conversion
    - Check if converted PDF already exists before converting
    - Use original filename (without extension) + ".pdf" as cache key
    - If cached PDF exists, return cached pdfUrl immediately
    - Store mapping in simple JSON file or database (prefer JSON file for simplicity)
  - [x] 3.6 Ensure PPTX conversion tests pass
    - Run ONLY the 2-8 tests written in 3.3
    - Verify PPTX converts to PDF successfully
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.3 pass
- PPTX files are successfully converted to PDF on server side
- Converted PDFs are saved to /public/uploads/converted/
- Caching prevents redundant conversions of same file
- Proper authentication and validation implemented
- Clear error messages for conversion failures
- Returns appropriate HTTP status codes (200, 401, 400, 404, 500)

---

### Frontend Components

#### Task Group 4: PDF Viewer Component
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 3

- [x] 4.0 Complete PDF viewer component with react-pdf
  - [x] 4.1 Install react-pdf library
    - Use pnpm to install react-pdf and @types/react-pdf
    - Install pdfjs-dist peer dependency
    - Update package.json
  - [x] 4.2 Write 2-8 focused tests for PDFViewer component
    - Test component renders with valid PDF URL
    - Test loading state is displayed while PDF loads
    - Test error state with fallback UI when PDF fails to load
    - Test page navigation controls (if implemented)
    - Skip: Testing zoom controls, PDF rendering quality, keyboard navigation
  - [x] 4.3 Create PDFViewer component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/PDFViewer.tsx`
    - Mark as client component with 'use client' directive
    - Props interface:
      ```typescript
      interface PDFViewerProps {
        fileUrl: string;
        fileName: string;
        contentType: 'presentation' | 'pdf';
        onError?: () => void;
      }
      ```
    - Import Document, Page from react-pdf
    - Configure worker path for pdfjs-dist
    - Implement loading state with spinner (use existing loading patterns from codebase)
    - Implement error boundary with fallback UI showing:
      - Error message
      - Download button that triggers onError callback
      - Follow EmptyState pattern from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/EmptyState.tsx`
    - For PPTX files (contentType === 'presentation'):
      - Call POST /api/content/convert-pptx with fileUrl in useEffect
      - Show loading state during conversion
      - Display converted PDF once pdfUrl is received
      - Handle conversion errors gracefully
    - Render PDF with Document and Page components
    - Implement responsive canvas sizing
    - Add page navigation controls (prev/next buttons with current/total page counter)
    - Use lucide-react icons for navigation (ChevronLeft, ChevronRight)
    - Add ARIA labels for accessibility: aria-label on navigation buttons
    - Follow Tailwind multi-line formatting from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/frontend/css.md` lines 21-46
    - Follow dark mode patterns using dark: prefix
    - Match responsive breakpoints from ContentCard (sm: 640px, lg: 1024px)
  - [x] 4.4 Ensure PDFViewer component tests pass
    - Run ONLY the 2-8 tests written in 4.2
    - Verify component renders and handles loading/error states
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 4.2 pass
- PDFViewer component successfully renders PDF files
- PPTX files trigger conversion API call and display converted PDF
- Loading spinner shows during PDF load and PPTX conversion
- Error state with fallback download option displays on failure
- Page navigation controls work correctly
- Component is responsive and matches existing design patterns
- Proper ARIA labels for accessibility
- Dark mode support implemented

---

#### Task Group 5: Content Metadata Sidebar Component
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 4

- [x] 5.0 Complete metadata sidebar component
  - [x] 5.1 Write 2-8 focused tests for ContentMetadataSidebar
    - Test component renders all metadata sections correctly
    - Test author link navigates to profile page
    - Test download button click triggers download API call
    - Test download button disabled state during download
    - Test download button only shows for uploaded files (not external links)
    - Skip: Testing fileSize formatting, date formatting, tag rendering edge cases
  - [x] 5.2 Create ContentMetadataSidebar component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ContentMetadataSidebar.tsx`
    - Mark as client component with 'use client' for download interactivity
    - Props interface:
      ```typescript
      interface ContentMetadataSidebarProps {
        content: {
          id: string;
          title: string;
          description?: string;
          type: 'presentation' | 'pdf' | 'link';
          tags: string[];
          submittedAt: Date | string;
          author: {
            id: string;
            firstName: string;
            lastName: string;
            email: string;
          };
          fileName?: string;
          fileSize?: number;
          fileUrl?: string;
          viewCount: number;
          likeCount: number;
          downloadCount: number;
        };
      }
      ```
    - Use Card, CardHeader, CardTitle, CardContent from shadcn/ui
    - Section 1: Engagement Metrics (prominent display at top)
      - Use Eye, Heart, Download icons from lucide-react
      - Display viewCount, likeCount, downloadCount with large text
      - Use grid layout: 3 columns on desktop, 3 columns on mobile
      - Follow engagement metrics pattern from ContentCard lines 132-143
    - Section 2: Author Information
      - Use Avatar component with AvatarFallback showing initials
      - Reuse getAuthorInitials function logic from ContentCard lines 77-79
      - Author name as clickable Link to `/profile/[authorId]`
      - Link should have hover:underline, focus:outline-none, focus:ring-2, focus:ring-primary
      - Display upload date using formatDate function
      - Reuse formatDate function logic from ContentCard lines 65-72
    - Section 3: Content Details
      - Display content type with appropriate icon (reuse getContentIcon from ContentCard lines 27-60)
      - Display file size formatted as MB/KB (e.g., "2.5 MB", "150 KB")
      - Display tags using Badge components
      - Follow tag display pattern from ContentCard lines 146-166
    - Section 4: Download Button (conditional)
      - Only show if fileUrl exists (not for external links)
      - Use Button component with Download icon from lucide-react
      - OnClick: call POST /api/content/[id]/download
      - Show loading state on button during download (isLoading state)
      - Disable button during download
      - Handle download errors with toast/alert (use console.error for now)
      - Trigger browser download with received file blob
    - Follow Tailwind multi-line responsive formatting
    - Use space-y-* utilities for consistent vertical spacing
    - Implement dark mode support with dark: prefix
    - Add proper ARIA labels for accessibility
  - [x] 5.3 Ensure ContentMetadataSidebar tests pass
    - Run ONLY the 2-8 tests written in 5.1
    - Verify metadata displays correctly and interactions work
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 5.1 pass
- All metadata sections render correctly with proper formatting
- Engagement metrics are prominently displayed at top
- Author name links to profile page with hover/focus states
- File size is formatted as human-readable (MB/KB)
- Tags display with Badge components
- Download button only shows for uploaded files
- Download button triggers API call and handles loading state
- Component is responsive and matches existing design patterns
- Proper ARIA labels for accessibility
- Dark mode support implemented

---

### Page Integration

#### Task Group 6: Enhanced Content Detail Page
**Assigned implementer:** ui-designer
**Dependencies:** Task Groups 4, 5

- [x] 6.0 Complete enhanced content detail page with viewer and metadata
  - [x] 6.1 Write 2-8 focused tests for enhanced detail page
    - Test page renders with PDFViewer and ContentMetadataSidebar
    - Test view count API is called on page load
    - Test responsive layout (two-column on desktop, single column on mobile)
    - Test content not found error state
    - Skip: Testing all metadata fields, testing PPTX conversion flow end-to-end
  - [x] 6.2 Update GET /api/content/[id] endpoint to include fileSize
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/route.ts`
    - Add fileSize to response data object (after fileName)
    - Add viewCount, likeCount, downloadCount to response
    - Response should include all fields needed by ContentMetadataSidebar
  - [x] 6.3 Enhance content detail page component
    - File: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/content/[id]/page.tsx`
    - Keep as Server Component for data fetching
    - Call PATCH /api/content/[id]/view on server side after fetching content (handle silently)
    - Replace viewer placeholder section with:
      - Two-column layout on lg+ screens: grid grid-cols-1 lg:grid-cols-12
      - Left column (lg:col-span-8): PDFViewer component
      - Right column (lg:col-span-4): ContentMetadataSidebar component
      - Single column on mobile: ContentMetadataSidebar at top, PDFViewer below
    - Import PDFViewer from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/PDFViewer.tsx`
    - Import ContentMetadataSidebar from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/components/ContentMetadataSidebar.tsx`
    - Pass fileUrl, fileName, and contentType to PDFViewer
    - Pass full content object to ContentMetadataSidebar
    - Enhance error state using EmptyState component pattern
    - Update Suspense fallback with better loading UI
    - Follow responsive breakpoint patterns: sm: 640px, lg: 1024px
    - Follow Tailwind multi-line formatting standards
    - Implement dark mode support
  - [x] 6.4 Ensure enhanced detail page tests pass
    - Run ONLY the 2-8 tests written in 6.1
    - Verify page layout and API integration work correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 6.1 pass
- Content detail page displays PDFViewer and ContentMetadataSidebar
- View count API is called on page load
- Two-column layout on desktop (viewer 66% width, sidebar 33% width)
- Single column on mobile (metadata at top, viewer below)
- Page handles content not found gracefully
- Loading state provides good UX during fetch
- Responsive design matches existing patterns
- Dark mode support implemented

---

### Testing & Quality Assurance

#### Task Group 7: Integration Testing and Gap Analysis
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-6

- [x] 7.0 Review existing tests and fill critical gaps only
  - [x] 7.1 Review tests from Task Groups 1-6
    - Review the 2-8 tests written by api-engineer for view tracking (Task 1.1)
    - Review the 2-8 tests written by api-engineer for download tracking (Task 2.1)
    - Review the 2-8 tests written by api-engineer for PPTX conversion (Task 3.3)
    - Review the 2-8 tests written by ui-designer for PDFViewer (Task 4.2)
    - Review the 2-8 tests written by ui-designer for ContentMetadataSidebar (Task 5.1)
    - Review the 2-8 tests written by ui-designer for enhanced detail page (Task 6.1)
    - Total existing tests: 39 tests (4 + 6 + 7 + 6 + 8 + 8)
  - [x] 7.2 Analyze test coverage gaps for THIS feature only
    - Identify critical user workflows lacking test coverage:
      - End-to-end flow: Page load -> View increment -> PDF display
      - End-to-end flow: PPTX content -> Conversion -> PDF display
      - End-to-end flow: Click download button -> Download increment -> File download
      - End-to-end flow: Click author name -> Navigate to profile
      - Integration: PDFViewer error state -> Fallback download button
    - Focus ONLY on gaps related to this spec's feature requirements
    - Do NOT assess entire application test coverage
    - Prioritize end-to-end workflows over unit test gaps
    - Do NOT test: edge cases, performance, accessibility, concurrent users
  - [x] 7.3 Write up to 10 additional strategic tests maximum
    - Add maximum of 10 new integration/E2E tests to fill identified critical gaps
    - Focus on integration points between components and APIs
    - Test critical user workflows end-to-end
    - Examples of strategic tests to consider:
      - Full page load flow with view count increment verification
      - PPTX conversion and display workflow
      - Download flow from button click to file served
      - Author profile navigation
      - Error handling integration between PDFViewer and page
    - Do NOT write comprehensive coverage for all scenarios
    - Skip: edge cases, performance tests, accessibility tests unless business-critical
    - Use React Testing Library best practices from standards
    - Use MSW for API mocking where appropriate
  - [x] 7.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's feature (tests from 1.1, 2.1, 3.3, 4.2, 5.1, 6.1, and 7.3)
    - Expected total: approximately 22-58 tests maximum
    - Do NOT run the entire application test suite
    - Verify critical workflows pass
    - Document any test failures and work with implementers to fix

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 22-58 tests total)
- Critical user workflows for this feature are covered:
  - View count increments on page load
  - PDF files display in viewer
  - PPTX files convert and display in viewer
  - Download button increments count and serves file
  - Author name links to profile page
  - Error states display appropriate fallbacks
- No more than 10 additional tests added by testing-engineer
- Testing focused exclusively on this spec's feature requirements
- All tests follow React Testing Library and Jest best practices
- Tests are maintainable and well-documented

---

## Execution Order

Recommended implementation sequence:

1. **API Layer** (Parallel execution possible)
   - Task Group 1: View Tracking API (api-engineer)
   - Task Group 2: Download Tracking API (api-engineer)
   - Task Group 3: PPTX Conversion API (api-engineer)

2. **Frontend Components** (Sequential after API layer)
   - Task Group 4: PDF Viewer Component (ui-designer)
   - Task Group 5: Content Metadata Sidebar (ui-designer)

3. **Page Integration** (After components complete)
   - Task Group 6: Enhanced Content Detail Page (ui-designer)

4. **Testing & QA** (After all implementation complete)
   - Task Group 7: Integration Testing and Gap Analysis (testing-engineer)

---

## Dependencies Summary

```
Task Group 1 (View API) ─┐
                         │
Task Group 2 (Download API) ─┼─> Task Group 4 (PDFViewer) ─┐
                             │                               │
Task Group 3 (PPTX API) ─────┘                              ├─> Task Group 6 (Page) ─> Task Group 7 (Testing)
                                                             │
                                    Task Group 5 (Sidebar) ─┘
```

---

## Notes

- **Library Selection**: For PPTX to PDF conversion (Task 3.1), prefer actively maintained libraries with TypeScript support. Document the decision in code comments.
- **File Storage**: All uploaded files are stored in `/public/uploads/`, converted PDFs in `/public/uploads/converted/`
- **Authentication**: All API endpoints require NextAuth.js authentication using getServerSession
- **Error Handling**: Follow existing error handling patterns from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/[id]/route.ts`
- **Response Formats**: All API responses follow the pattern: `{ success: boolean, data?: any, error?: string }`
- **Responsive Design**: Follow mobile-first approach with breakpoints: sm (640px), lg (1024px)
- **Tailwind Formatting**: Use multi-line formatting with breakpoints on separate lines
- **Dark Mode**: All components must support dark mode using `dark:` prefix
- **Accessibility**: Include proper ARIA labels on interactive elements
- **Testing Philosophy**: Write minimal focused tests (2-8 per task group) during development, comprehensive testing in Task Group 7
- **Reusable Logic**: Extract and reuse helper functions from ContentCard (getContentIcon, formatDate, getAuthorInitials)
- **Component Patterns**: Follow existing shadcn/ui component usage patterns from ContentCard and EmptyState

---

## Success Criteria

- All 7 task groups completed successfully
- Approximately 22-58 feature-specific tests passing
- Users can view PDF and PPTX files in browser without downloading
- View count increments automatically on page load
- Download button increments download count and serves file
- Author name links to profile page
- Engagement metrics prominently displayed
- Page is responsive and accessible
- PPTX files convert to PDF server-side
- All interactions maintain WCAG 2.1 Level AA accessibility standards
- Code follows all project standards and conventions
