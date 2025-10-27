# Specification: Content Detail Page

## Goal
Enable users to view detailed content information with an embedded PDF/PPTX viewer, track engagement metrics (views, downloads), and access author profiles. This feature provides a comprehensive viewing experience for uploaded presentations and PDFs.

## User Stories
- As a user, I want to view presentation and PDF files in a browser-based viewer so that I can review content without downloading it
- As a user, I want to see complete metadata about content (author, date, tags, engagement stats) so that I can learn more about the content and its creator
- As a user, I want to download uploaded files so that I can access them offline
- As a user, I want to click on an author's name to navigate to their profile so that I can discover more content from the same creator
- As a content creator, I want my view and download counts to be tracked automatically so that I can see how popular my content is

## Core Requirements

### Functional Requirements
- Display comprehensive content metadata including title, description, author, upload date, tags, file size, and engagement metrics
- Convert PPTX files to PDF on the server side for consistent viewing
- Embed PDF viewer using react-pdf library (no iframes)
- Automatically increment view count when page loads via server-side API call
- Display download button only for uploaded files (not external links)
- Increment download count via API endpoint before serving file download
- Make author name a clickable link navigating to `/profile/[authorId]`
- Show loading spinner while PDF viewer loads
- Display error message with download fallback if viewer fails
- Support responsive layout: full-width viewer on mobile, two-column layout (viewer + metadata sidebar) on desktop

### Non-Functional Requirements
- Performance: PDF viewer should load within 3 seconds for files under 10MB
- Accessibility: Maintain WCAG 2.1 Level AA compliance with proper ARIA labels and keyboard navigation
- Security: Protected route requiring authentication, validate file types and sizes
- Browser compatibility: Support modern browsers with PDF viewing capabilities
- Mobile-friendly: Touch-optimized controls, responsive typography

## Visual Design
No mockups provided. Follow existing design patterns from ContentCard, dashboard, and detail page layouts.

**Key UI Elements:**
- Two-column layout on desktop (lg breakpoint): viewer (60-70% width) + metadata sidebar (30-40% width)
- Single column on mobile: metadata at top, viewer below
- Prominent engagement metrics display with icons (Eye, Heart, Download)
- Download button with icon and clear label
- Loading spinner overlay during PDF rendering
- Error state with fallback download option

**Responsive Breakpoints:**
- Mobile: Default, full width
- Tablet (sm): 640px+
- Desktop (lg): 1024px+

## Reusable Components

### Existing Code to Leverage
**Models:**
- `src/lib/models/Content.ts`: Content model with all required fields (title, description, type, tags, author, fileUrl, fileName, fileSize, viewCount, likeCount, downloadCount)
- `src/lib/models/User.ts`: User model for author population

**Components:**
- `src/components/ContentCard.tsx`: Reuse icon selection logic (getContentIcon), date formatting (formatDate), author initials generation (getAuthorInitials)
- `src/components/ui/card.tsx`: Card, CardHeader, CardTitle, CardDescription, CardContent for metadata display
- `src/components/ui/badge.tsx`: For tags display
- `src/components/ui/avatar.tsx`: For author avatar display
- `src/components/ui/button.tsx`: For download button
- `src/components/EmptyState.tsx`: Pattern for error fallback UI

**API Patterns:**
- `src/app/api/content/[id]/route.ts`: GET endpoint pattern for fetching content by ID with populated author
- `src/app/api/content/submit/route.ts`: File handling patterns, authentication checks, error handling

**Utilities:**
- `src/lib/utils/fileUpload.ts`: File validation, unique naming, disk storage patterns

**Page Structure:**
- `src/app/content/[id]/page.tsx`: Existing shell page to be enhanced with viewer functionality

### New Components Required
**PDFViewer Component (`src/components/PDFViewer.tsx`):**
- React client component using react-pdf library
- Props: fileUrl (string), fileName (string), onError (callback)
- Features: Loading state, error handling with fallback, page navigation controls, zoom controls
- Why new: No existing PDF viewing component in codebase

**ContentMetadataSidebar Component (`src/components/ContentMetadataSidebar.tsx`):**
- Display all metadata in organized sections
- Show engagement metrics prominently
- Author section with clickable link to profile
- Download button with API integration
- Tags section with badges
- Why new: Specific layout and interaction patterns for detail page metadata that differ from ContentCard

## Technical Approach

### Database
**Content Model (Existing):**
- Already has all required fields: viewCount, downloadCount, likeCount, fileUrl, fileName, fileSize, type, tags, author (ObjectId reference to User)
- No schema changes needed

**Queries:**
- Fetch content by ID with populated author: `Content.findById(id).populate('author', 'firstName lastName email')`
- Increment view count: `Content.findByIdAndUpdate(id, { $inc: { viewCount: 1 } })`
- Increment download count: `Content.findByIdAndUpdate(id, { $inc: { downloadCount: 1 } })`

### API

**New Endpoints:**

1. **PATCH /api/content/[id]/view**
   - Purpose: Increment view count
   - Auth: Required
   - Request: No body
   - Response: `{ success: true, viewCount: number }`
   - Error codes: 401 (unauthorized), 404 (not found), 500 (server error)

2. **POST /api/content/[id]/download**
   - Purpose: Increment download count and serve file
   - Auth: Required
   - Request: No body
   - Response: File stream with proper headers (Content-Disposition, Content-Type)
   - Error codes: 401 (unauthorized), 403 (external link, not downloadable), 404 (not found), 500 (server error)
   - Behavior: Increment downloadCount, then serve file from `/public/uploads/[fileName]`

3. **POST /api/content/convert-pptx** (Server-side conversion endpoint)
   - Purpose: Convert PPTX to PDF for viewing
   - Auth: Required
   - Request: `{ fileUrl: string }`
   - Response: `{ success: true, pdfUrl: string }`
   - Implementation: Use library like `libreoffice-convert` or `pdf-lib` with `officegen` for conversion
   - Cache converted PDFs to avoid re-conversion
   - Store converted PDFs in `/public/uploads/converted/` with UUID naming

**Modified Endpoints:**
- GET /api/content/[id]: Add fileSize to response data

### Frontend

**Page Enhancement (`src/app/content/[id]/page.tsx`):**
- Server Component: Fetch content data, call view count API on server side
- Layout: Two-column grid on lg+, single column on mobile
- Left/Top: PDFViewer component (60-70% width on desktop)
- Right/Bottom: ContentMetadataSidebar component (30-40% width on desktop)
- Error handling: Show EmptyState pattern if content not found
- Loading state: Use Suspense with loading UI

**PDFViewer Component (`src/components/PDFViewer.tsx`):**
- Client component: 'use client'
- Library: react-pdf (install via pnpm)
- Props: fileUrl, fileName, onError
- Features:
  - Display PDF with Document and Page components from react-pdf
  - Loading spinner overlay using existing loading patterns
  - Error boundary with fallback UI and download button
  - Page navigation (prev/next buttons with page counter)
  - Responsive canvas sizing
  - ARIA labels for accessibility
- If file is PPTX, call conversion API first, then display PDF

**ContentMetadataSidebar Component (`src/components/ContentMetadataSidebar.tsx`):**
- Client component for download button interactivity
- Sections:
  1. Engagement metrics (views, likes, downloads) with icons - large, prominent display
  2. Author info with Avatar, name (clickable Link to profile), upload date
  3. Content details: type, file size (formatted), tags with Badges
  4. Download button (if fileUrl exists): calls download API, shows loading state
- Follow existing responsive patterns from ContentCard
- Use existing UI components (Card, Badge, Avatar, Button)

**Styling:**
- Follow Tailwind conventions from existing components
- Mobile-first responsive classes
- Multi-line breakpoint formatting for readability
- Consistent spacing with space-y-* utilities
- Dark mode support using dark: prefix

### Testing

**Unit Tests:**
- PDFViewer component: Test loading, error states, file URL handling, conversion triggering
- ContentMetadataSidebar: Test author link generation, download button interaction, metrics display
- API routes: Test view increment, download increment, authentication checks, file serving

**Integration Tests:**
- Full page rendering with mocked content data
- View count API call on page load
- Download flow: button click -> API call -> file download
- PPTX conversion flow: detection -> API call -> PDF display
- Profile navigation: author link click -> navigation to profile page

**E2E Considerations:**
- Test PDF viewing with sample files
- Test PPTX conversion and viewing
- Test engagement metric updates
- Test responsive layout on different screen sizes
- Test error handling (file not found, conversion failure)

## Out of Scope
- Commenting or discussion features
- Social sharing buttons (Facebook, Twitter, etc.)
- Related or recommended content suggestions
- Edit or delete functionality for content owners
- Rating system beyond existing likes
- Tracking individual users who downloaded content
- Version history for content
- Content editing capabilities
- Full-text search within PDFs
- Advanced PDF viewer features (annotations, bookmarks)
- Video or other media type support
- Batch download functionality

## Success Criteria
- Users can view PPTX and PDF files in browser without downloading
- View count increments automatically on page load for authenticated users
- Download button is visible only for uploaded files (not external links) and increments download count
- Author name links to author profile page
- Engagement metrics (views, likes, downloads) are prominently displayed and update correctly
- Page layout is responsive and usable on mobile, tablet, and desktop
- Loading states and error handling provide clear feedback to users
- PDF viewer loads within 3 seconds for typical files (under 10MB)
- PPTX files are successfully converted to PDF server-side
- All interactions maintain WCAG 2.1 Level AA accessibility standards
