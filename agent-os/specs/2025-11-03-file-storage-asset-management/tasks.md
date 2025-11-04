# Task Breakdown: File Storage & Asset Management

## Overview
Total Tasks: 4 Task Groups
Assigned roles: database-engineer, api-engineer, ui-designer, testing-engineer

## Task List

### Database Layer

#### Task Group 1: Content Model Extension for Thumbnails
**Assigned implementer:** database-engineer
**Dependencies:** None

- [x] 1.0 Complete database layer for thumbnail support
  - [x] 1.1 Write 2-8 focused tests for Content model thumbnail fields
    - Limit to 2-8 highly focused tests maximum
    - Test only critical model behaviors (e.g., thumbnailUrl field validation, thumbnailStatus enum validation, default status value)
    - Skip exhaustive coverage of all methods and edge cases
  - [x] 1.2 Extend Content model in `/src/lib/models/Content.ts`
    - Add `thumbnailUrl?: string` field for storing thumbnail path
    - Add `thumbnailStatus?: 'pending' | 'generated' | 'failed'` field with default 'pending'
    - Reuse pattern from existing fileUrl, fileName, fileSize fields
    - Keep all existing file-related fields unchanged
  - [x] 1.3 Add model hook for file cleanup on deletion
    - Implement pre-remove middleware in Content model
    - Delete original file from `/public/uploads/` using fs.unlink()
    - Delete thumbnail file if thumbnailUrl exists (handle missing file gracefully)
    - Delete converted PDF from `/public/uploads/converted/` if exists
    - Log errors but don't fail content deletion
    - Follow existing file system operation patterns from `/src/app/api/content/convert-pptx/route.ts`
  - [x] 1.4 Ensure database layer tests pass
    - Run ONLY the 2-8 tests written in 1.1
    - Verify thumbnail fields are properly validated
    - Verify deletion hook works correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- Content model has thumbnailUrl and thumbnailStatus fields
- thumbnailStatus defaults to 'pending'
- Pre-remove middleware deletes all associated files
- File deletion errors are logged but don't block content deletion

### API & Services Layer

#### Task Group 2: File Download, Thumbnail Generation, and Deletion Services
**Assigned implementer:** api-engineer
**Dependencies:** Task Group 1

- [x] 2.0 Complete API and service layer
  - [x] 2.1 Write 2-8 focused tests for API endpoints and services
    - Limit to 2-8 highly focused tests maximum
    - Test only critical operations (e.g., authenticated file download, thumbnail generation success case, file deletion utility)
    - Skip exhaustive testing of all edge cases and error scenarios
  - [x] 2.2 Create secure file download API endpoint
    - Create `/src/app/api/files/download/[filename]/route.ts`
    - Implement GET handler with authentication check using NextAuth getServerSession
    - Validate user session, return 401 if unauthenticated
    - Read file from `/public/uploads/[filename]` using fs.readFile
    - Stream file to client with appropriate content-type header
    - Return 404 if file not found
    - Follow authentication pattern from `/src/app/api/content/submit/route.ts`
    - Follow error response format from existing API endpoints
  - [x] 2.3 Create thumbnail generation service
    - Create `/src/lib/services/thumbnailService.ts`
    - Implement `generateThumbnail(fileUrl: string, contentId: string)` function
    - For PDF files: Use pdf-lib or pdfjs-dist to extract first page, convert to JPG with sharp
    - For PPT/PPTX files: Leverage existing libreoffice-convert to convert first slide to PDF, then use sharp to convert to JPG
    - Save thumbnail as `{uuid}-thumb.jpg` in `/public/uploads/`
    - Update Content model with thumbnailUrl and thumbnailStatus ('generated' or 'failed')
    - Handle errors gracefully: log error, set status to 'failed', continue
    - Use async/await pattern for background processing
    - Follow file processing patterns from `/src/app/api/content/convert-pptx/route.ts`
  - [x] 2.4 Create internal thumbnail generation API endpoint
    - Create `/src/app/api/files/generate-thumbnail/route.ts`
    - Implement POST handler accepting fileUrl and contentId
    - Call thumbnailService.generateThumbnail()
    - Return success/failure status
    - This endpoint is for internal use (called after file upload)
  - [x] 2.5 Create file deletion utility
    - Create `/src/lib/utils/fileDelete.ts`
    - Implement `deleteFile(filePath: string)` function using fs.unlink
    - Implement `deleteThumbnail(fileUrl: string)` function to delete corresponding thumbnail
    - Handle cases where files don't exist (no error thrown)
    - Export utilities for use in deletion hooks
  - [x] 2.6 Update existing content submission endpoint
    - Modify `/src/app/api/content/submit/route.ts`
    - After successful file upload, trigger thumbnail generation asynchronously
    - Call `/api/files/generate-thumbnail` endpoint with fileUrl and contentId
    - Don't wait for thumbnail generation to complete
    - Return success response immediately to user
  - [x] 2.7 Ensure API and service layer tests pass
    - Run ONLY the 2-8 tests written in 2.1
    - Verify authenticated downloads work
    - Verify thumbnail generation creates files
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- Download API returns files only for authenticated users
- Download API returns 401 for unauthenticated requests
- Thumbnail generation creates JPG thumbnails for PDFs and PowerPoints
- Thumbnail generation updates Content model with status
- File deletion utilities handle missing files gracefully
- Content submission triggers async thumbnail generation

### Frontend Components

#### Task Group 3: UI Updates for File Upload Experience
**Assigned implementer:** ui-designer
**Dependencies:** Task Group 2

- [x] 3.0 Complete UI updates
  - [x] 3.1 Write 2-8 focused tests for UI components
    - Limit to 2-8 highly focused tests maximum
    - Test only critical component behaviors (e.g., loading spinner displays during upload, file validation errors show correctly)
    - Skip exhaustive testing of all component states and interactions
  - [x] 3.2 Update file upload component with loading spinner
    - Modify `/src/app/submit/page.tsx` (or relevant upload component)
    - Add loading state during file upload
    - Display simple loading spinner (use existing Lucide React icon or shadcn/ui component)
    - Disable submit button during upload
    - Follow existing loading state patterns from Feature #2
    - Reuse existing form validation patterns
  - [x] 3.3 Add thumbnail display to content views
    - Update content list/card components to display thumbnails
    - Show thumbnailUrl if thumbnailStatus is 'generated'
    - Show placeholder or loading indicator if status is 'pending'
    - Show default file icon if status is 'failed' or no thumbnail
    - Follow existing content display patterns
    - Use responsive image sizing (responsive design patterns from standards)
  - [x] 3.4 Update content detail pages with secure download links
    - Modify content detail view to use download API endpoint
    - Change file links to point to `/api/files/download/[filename]`
    - Add download button/link with appropriate styling
    - Show file size and type information
    - Follow existing content detail page patterns
  - [x] 3.5 Enhance client-side file validation feedback
    - Update file input validation to show clear error messages
    - Validate file type (PPT, PPTX, PDF) before upload
    - Validate file size (50MB max) before upload
    - Display validation errors prominently near file input
    - Follow existing error display patterns from Feature #2
    - Reuse validation logic from `/src/lib/validations/content.ts`
  - [x] 3.6 Ensure UI component tests pass
    - Run ONLY the 2-8 tests written in 3.1
    - Verify loading spinner appears during upload
    - Verify validation errors display correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- Loading spinner displays during file upload
- File validation errors appear before upload attempt
- Thumbnails display correctly in content views
- Download links use secure API endpoint
- UI matches existing design patterns from Feature #2

### Middleware & Security

#### Task Group 4: File Access Protection Middleware
**Assigned implementer:** api-engineer
**Dependencies:** Task Groups 1-3

- [x] 4.0 Complete middleware and security layer
  - [x] 4.1 Write 2-8 focused tests for middleware
    - Limit to 2-8 highly focused tests maximum
    - Test only critical behaviors (e.g., authenticated user can access files, unauthenticated user redirected)
    - Skip exhaustive testing of all middleware scenarios
  - [x] 4.2 Evaluate middleware approach for static file protection
    - Assess if Next.js middleware can protect `/public/uploads/` directory
    - Test middleware matcher pattern: `'/uploads/:path*'`
    - If middleware doesn't work for static files, document alternative approach
  - [x] 4.3 Implement file access protection
    - Option A: Update `/src/middleware.ts` to protect `/uploads/:path*` routes
      - Add matcher for '/uploads/:path*'
      - Check user authentication using NextAuth
      - Redirect to login if unauthenticated
      - Allow access if authenticated
    - Option B (if middleware doesn't work): Use API route approach
      - All file access already goes through `/api/files/download/[filename]`
      - Ensure no direct access to `/public/uploads/` is possible
      - Document that files should be served via API, not directly
  - [x] 4.4 Test authentication protection
    - Verify unauthenticated users cannot access files
    - Verify authenticated users can access files
    - Test with various file types and paths
    - Follow existing middleware patterns from `/src/middleware.ts`
  - [x] 4.5 Ensure middleware tests pass
    - Run ONLY the 2-8 tests written in 4.1
    - Verify authentication checks work correctly
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 4.1 pass
- Unauthenticated users cannot download files
- Authenticated users can download files
- File access protection works consistently
- Solution is documented if middleware approach has limitations

### Testing & Validation

#### Task Group 5: Test Review & Gap Analysis
**Assigned implementer:** testing-engineer
**Dependencies:** Task Groups 1-4

- [x] 5.0 Review existing tests and fill critical gaps only
  - [x] 5.1 Review tests from Task Groups 1-4
    - Review the 2-8 tests written by database-engineer (Task 1.1)
    - Review the 2-8 tests written by api-engineer (Tasks 2.1 and 4.1)
    - Review the 2-8 tests written by ui-designer (Task 3.1)
    - Total existing tests: approximately 8-32 tests
  - [x] 5.2 Analyze test coverage gaps for THIS feature only
    - Identify critical user workflows that lack test coverage
    - Focus ONLY on gaps related to this spec's feature requirements
    - Do NOT assess entire application test coverage
    - Prioritize integration tests for:
      - File upload → thumbnail generation → display workflow
      - File download authentication flow
      - File deletion when content is removed
      - File size validation (49MB pass, 51MB fail)
      - MIME type validation and spoofing prevention
  - [x] 5.3 Write up to 10 additional strategic tests maximum
    - Add maximum of 10 new tests to fill identified critical gaps
    - Focus on integration points and end-to-end workflows
    - Test file upload with invalid MIME type (spoofing attempt)
    - Test file size limit validation (just under and just over 50MB)
    - Test thumbnail generation failure handling (graceful degradation)
    - Test file deletion cascade (content deleted → files cleaned up)
    - Test concurrent upload scenarios (if critical)
    - Test download authentication (unauthenticated → 401, authenticated → success)
    - Do NOT write comprehensive coverage for all scenarios
    - Skip edge cases and performance tests unless business-critical
  - [x] 5.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's feature
    - Expected total: approximately 18-42 tests maximum
    - Verify all critical workflows pass
    - Do NOT run the entire application test suite
    - Fix any failing tests

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 18-42 tests total)
- Critical user workflows for file storage and asset management are covered
- No more than 10 additional tests added by testing-engineer
- Testing focused exclusively on this spec's feature requirements
- File upload, thumbnail generation, download, and deletion flows are validated
- MIME type validation and size limits are tested
- Authentication protection is verified

## Execution Order

Recommended implementation sequence:
1. Database Layer (Task Group 1) - Extend Content model with thumbnail fields and deletion hooks
2. API & Services Layer (Task Group 2) - Build download API, thumbnail service, and deletion utilities
3. Frontend Components (Task Group 3) - Update UI for loading states, thumbnails, and secure downloads
4. Middleware & Security (Task Group 4) - Protect file access with authentication
5. Test Review & Gap Analysis (Task Group 5) - Verify complete workflows and fill critical test gaps

## Key Dependencies & Integration Points

### Reusable Components from Feature #2
- `/src/lib/utils/fileUpload.ts` - Core file upload utilities (generateUniqueFileName, validateFileType, validateFileSize, saveFileToDisk, detectContentType)
- `/src/app/api/content/submit/route.ts` - File upload API patterns (FormData parsing, authentication, error responses)
- `/src/lib/validations/content.ts` - Zod validation schemas (file size, MIME type)
- `/src/app/submit/page.tsx` - Form UI patterns (React Hook Form, loading states, error display)
- `/src/lib/models/Content.ts` - Content model with existing file fields (fileUrl, fileName, fileSize)
- `/src/middleware.ts` - Authentication middleware pattern (JWT validation, protected routes)
- `/src/app/api/content/convert-pptx/route.ts` - File processing patterns (fs operations, directory creation, error handling)

### New Libraries & Dependencies
- **sharp** - Image processing and optimization for thumbnail generation
- **pdf-lib** or **pdfjs-dist** - PDF thumbnail extraction (first page)
- **libreoffice-convert** - Already in project, reuse for PowerPoint conversion

### File Storage Structure
```
/public/uploads/
  ├── {uuid}.pdf                 # Original PDF file
  ├── {uuid}.pptx                # Original PowerPoint file
  ├── {uuid}-thumb.jpg           # NEW - Generated thumbnail
  └── converted/                 # Existing converted PDFs (from Feature #2)
      └── {uuid}.pdf
```

### API Endpoint Summary
- `POST /api/content/submit` - Existing, modify to trigger async thumbnail generation
- `GET /api/files/download/[filename]` - NEW - Secure authenticated file download
- `POST /api/files/generate-thumbnail` - NEW - Internal endpoint for async thumbnail generation

### Validation Requirements
- **Client-side:** File extension (.ppt, .pptx, .pdf), file size (50MB max)
- **Server-side:** File extension, MIME type (`application/pdf`, `application/vnd.ms-powerpoint`, `application/vnd.openxmlformats-officedocument.presentationml.presentation`), file size, buffer inspection
- **Security:** MIME type verification prevents file type spoofing attacks

## Technical Notes

### Heroku Ephemeral Filesystem
- Files stored in `/public/uploads/` will be lost on dyno restarts
- This is acceptable for MVP; AWS S3 migration planned for future
- Ensure graceful handling when files are missing

### Thumbnail Generation Process
1. File upload completes → return success to user immediately
2. Queue background job (call `/api/files/generate-thumbnail`)
3. Background job extracts first page/slide and converts to JPG
4. Update Content model with thumbnailUrl and status
5. On failure: set status to 'failed', log error, continue gracefully

### Performance Considerations
- File uploads should complete within 30 seconds for 50MB files
- Thumbnail generation should complete within 60 seconds
- System must handle 50+ concurrent uploads without degradation
- Async thumbnail generation prevents blocking user experience

### Error Handling Strategy
- Follow existing Zod validation error patterns (400 with field-specific messages)
- Authentication errors return 401 with "Authentication required"
- File system errors return 500 with generic message (log details server-side)
- File not found returns 404 with "File not found"
- Consistent error response format across all endpoints

## Success Metrics
- Users can upload PPT, PPTX, and PDF files up to 50MB
- File uploads complete within 30 seconds for 50MB files
- Invalid file types rejected with clear error messages
- Unauthenticated users cannot download files
- Thumbnails generated for 95%+ of uploads within 60 seconds
- Files and thumbnails immediately deleted when content removed
- Zero file collisions (UUID naming)
- MIME type validation prevents spoofing attacks
- System handles 50+ concurrent uploads
- Upload success rate exceeds 99% for valid files
