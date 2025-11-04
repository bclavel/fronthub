# Specification: File Storage & Asset Management

## Goal
Create a production-ready file storage and asset management system that handles file uploads, validation, secure access control, and thumbnail generation for PPT, PPTX, and PDF files, with immediate file deletion when content is removed.

## User Stories
- As a content creator, I want to upload presentation and PDF files with proper validation so that I can share knowledge with the team
- As a logged-in user, I want to download uploaded files securely so that I can access shared content
- As a content creator, I want to see thumbnail previews of my uploaded files so that I can quickly identify content visually
- As a system administrator, I want files to be properly validated and size-limited so that the system remains secure and performs well
- As a content owner, I want files to be immediately deleted when I remove content so that storage is efficiently managed

## Core Requirements

### Functional Requirements
- Upload single files (PPT, PPTX, PDF) with 50MB size limit
- Client-side and server-side validation (file type, size, MIME type)
- Store files in `/public/uploads/` directory with UUID-based naming
- Generate thumbnails asynchronously for PDF and PowerPoint files
- Provide authenticated download access via middleware checks
- Immediately delete files and thumbnails when content is removed
- Display simple loading spinner during upload operations
- No drag-and-drop interface (standard file input only)
- No multi-file upload support

### Non-Functional Requirements
- File uploads complete within 30 seconds for 50MB files
- Thumbnail generation completes within 60 seconds for typical files
- Support 50+ concurrent file uploads
- Maintain file system integrity on Heroku's ephemeral filesystem
- Graceful degradation when thumbnail generation fails
- Clear error messages for validation failures
- MIME type spoofing prevention through proper validation

## Visual Design
No visual mockups provided. UI should follow existing patterns from Feature #2 (Content Submission System).

Key UI elements:
- Standard file input (no drag-and-drop)
- Loading spinner during upload
- Error messages for validation failures
- Success confirmation after upload
- Thumbnail display in content views

## Reusable Components

### Existing Code to Leverage

**From Feature #2 - Content Submission System:**
- `/src/lib/utils/fileUpload.ts` - Core file upload utilities:
  - `generateUniqueFileName()` - UUID-based filename generation
  - `validateFileType()` - File type validation (PPT, PPTX, PDF)
  - `validateFileSize()` - File size validation (50MB limit)
  - `saveFileToDisk()` - Save files to `/public/uploads/`
  - `detectContentType()` - Determine content type from extension
- `/src/app/api/content/submit/route.ts` - File upload API patterns:
  - FormData parsing for multipart uploads
  - Authentication checks with NextAuth
  - Error response formatting with Zod
  - File and metadata processing flow
- `/src/lib/validations/content.ts` - Zod validation schemas:
  - File size validation (50MB)
  - MIME type validation
  - File type refinements
- `/src/app/submit/page.tsx` - Form UI patterns:
  - React Hook Form integration
  - File upload component usage
  - Loading state management
  - Error display patterns
- `/src/lib/models/Content.ts` - Content model with file fields:
  - `fileUrl` - Path to uploaded file
  - `fileName` - Original filename
  - `fileSize` - File size in bytes
- `/src/middleware.ts` - Authentication middleware pattern:
  - JWT token validation
  - Protected route handling
  - Redirect logic for unauthorized access

**From Feature #2 - PPTX Conversion System:**
- `/src/app/api/content/convert-pptx/route.ts` - File processing patterns:
  - File system operations (read/write)
  - Directory creation (`fs.mkdir` with recursive)
  - Buffer handling for file conversions
  - Cache key generation from filenames
  - Error handling for file operations

### New Components Required

**Thumbnail Generation Service:**
- Cannot reuse existing conversion logic (converts to PDF, not thumbnails)
- Need new service to generate JPG thumbnails from PDF and PowerPoint files
- Requires background job processing for async execution
- Must handle failures gracefully without blocking uploads

**File Download API:**
- New API endpoint for secure file downloads
- Requires middleware authentication checks
- Must track download counts
- Cannot reuse existing API patterns (new use case)

**File Deletion Utility:**
- New utility to delete both original files and thumbnails
- Must handle cases where thumbnail doesn't exist
- Integrates with content deletion hooks
- Cannot reuse existing file operations (deletion vs upload)

**Download Middleware:**
- New middleware to protect `/uploads/` directory access
- Must validate authentication for all file requests
- Different from existing middleware (protects static files, not routes)

## Technical Approach

### Database Schema
Leverage existing Content model fields, add thumbnail field:

```typescript
// Extend existing Content model in /src/lib/models/Content.ts
{
  fileUrl?: string,           // Existing - Path to uploaded file
  fileName?: string,           // Existing - Original filename
  fileSize?: number,           // Existing - File size in bytes
  thumbnailUrl?: string,       // NEW - Path to generated thumbnail
  thumbnailStatus?: 'pending' | 'generated' | 'failed'  // NEW - Thumbnail generation status
}
```

### API Endpoints

**Extend existing endpoint:**
- `POST /api/content/submit` - Already exists, no changes needed

**New endpoints:**
- `GET /api/files/download/[filename]` - Secure file download with auth check
  - Validates user authentication
  - Increments download count
  - Streams file to client
  - Returns 401 if unauthenticated
  - Returns 404 if file not found

**Background job endpoint:**
- `POST /api/files/generate-thumbnail` - Internal endpoint for async thumbnail generation
  - Accepts fileUrl and contentId
  - Generates thumbnail using sharp/pdf-lib
  - Updates Content model with thumbnailUrl and status
  - Called automatically after file upload

### File Storage Structure
```
/public/uploads/
  ├── {uuid}.pdf                 # Original PDF file
  ├── {uuid}.pptx                # Original PowerPoint file
  ├── {uuid}-thumb.jpg           # Generated thumbnail
  └── converted/                 # Existing converted PDFs (from Feature #2)
      └── {uuid}.pdf
```

### Middleware Authentication
Update existing `/src/middleware.ts` to protect `/uploads/` directory:

```typescript
// Add to middleware matcher config
matcher: [
  // Existing protected routes...
  '/uploads/:path*',  // NEW - Protect all uploaded files
]
```

Alternative approach (if middleware doesn't work for static files):
- Create Next.js API route at `/api/files/[...path]/route.ts`
- Route reads files from `/public/uploads/` and streams to client
- Apply authentication checks in route handler
- Change file storage to use non-public directory

### Thumbnail Generation Process
1. File upload completes successfully
2. Return success response immediately to user
3. Queue background job for thumbnail generation
4. Background job:
   - For PDF: Extract first page, convert to JPG
   - For PPT/PPTX: Convert first slide to JPG (may require LibreOffice or similar)
   - Save as `{uuid}-thumb.jpg` in `/uploads/`
   - Update Content model with `thumbnailUrl` and `thumbnailStatus`
   - On failure: Update status to 'failed', log error, continue gracefully

Libraries for thumbnail generation:
- **pdf-lib** or **pdfjs-dist** - PDF thumbnail extraction
- **sharp** - Image processing and optimization
- **libreoffice-convert** - PowerPoint to image conversion (already in project)
- Alternative: Use existing PPTX→PDF conversion, then PDF→image

### File Deletion Flow
1. User deletes content (via existing delete endpoint)
2. Delete hook in Content model pre-remove middleware:
   - Delete original file from `/public/uploads/`
   - Delete thumbnail file (if exists)
   - Delete converted PDF (if exists) from `/public/uploads/converted/`
   - Use `fs.unlink()` for file deletion
   - Log errors but don't fail content deletion

### Validation Strategy
**Client-side (in browser before upload):**
- File extension check (.ppt, .pptx, .pdf)
- File size check (50MB max)
- Immediate user feedback on validation failure

**Server-side (in API endpoint):**
- File extension validation
- MIME type validation (prevent spoofing)
- File size validation
- Buffer inspection for additional security
- Reject invalid uploads with 400 status

**MIME types allowed:**
- `application/pdf`
- `application/vnd.ms-powerpoint`
- `application/vnd.openxmlformats-officedocument.presentationml.presentation`

### Error Handling
Follow existing patterns from `/src/app/api/content/submit/route.ts`:
- Zod validation errors → 400 with field-specific messages
- Authentication errors → 401 with "Authentication required"
- File system errors → 500 with generic message (log details)
- File not found → 404 with "File not found"
- Return consistent error response format:
  ```typescript
  {
    success: false,
    error?: string,           // General error message
    errors?: Array<{          // Field-specific errors
      field: string,
      message: string
    }>
  }
  ```

### Testing Requirements
- Unit tests for file validation functions
- Unit tests for file deletion utility
- Integration tests for upload API endpoint
- Integration tests for download API endpoint with auth
- Integration tests for thumbnail generation (mock file operations)
- Test file size limits (49MB pass, 51MB fail)
- Test MIME type validation and spoofing prevention
- Test concurrent upload scenarios
- Test graceful degradation when thumbnail generation fails
- Test file deletion on content removal

## Out of Scope
- File versioning
- Virus scanning
- Automated format conversion (beyond thumbnail generation)
- File compression/optimization
- CDN integration
- Drag-and-drop upload interface
- Multi-file upload
- Time-limited signed URLs
- File recovery/soft-delete
- Owner-only access restrictions (any authenticated user can download)
- AWS S3 integration (deferred for post-MVP)
- File editing capabilities
- Batch operations
- Progress bars for upload (simple spinner only)
- Preview generation for formats other than first page/slide
- Video or audio file support

## Success Criteria
- Users can successfully upload PPT, PPTX, and PDF files up to 50MB
- File uploads complete within 30 seconds for 50MB files
- Invalid file types are rejected with clear error messages
- Unauthenticated users cannot download files
- Thumbnails are generated for 95%+ of uploads within 60 seconds
- Files and thumbnails are immediately deleted when content is removed
- Zero file collisions due to UUID naming
- MIME type validation prevents file type spoofing attacks
- System handles 50+ concurrent uploads without degradation
- Upload success rate exceeds 99% for valid files
- Error messages are clear and actionable for users
