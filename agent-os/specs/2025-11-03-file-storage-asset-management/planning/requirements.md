# Spec Requirements: File Storage & Asset Management

## Initial Description
Feature #9: File Storage & Asset Management.

Feature description:
- Production-ready file storage solution (Heroku static serving or AWS S3)
- File size validation and type checking
- Secure download URLs with access control
- CDN optimization for file serving (if needed)
- File deletion handling when content is removed

## Requirements Discussion

### First Round Questions

**Q1: Storage Solution - I assume we should use `/public/uploads/` directory with Heroku's ephemeral filesystem for the MVP, understanding that files will be lost on dyno restarts. Is that acceptable for now, or should we implement AWS S3 from the start?**
**Answer:** /public/uploads/ for MVP

**Q2: File Size Limits - I'm thinking we should set a maximum file size limit (e.g., 50MB for presentations, 25MB for PDFs). What size limits make sense for your use case?**
**Answer:** Keep 50MB limit

**Q3: File Type Validation - Should we validate file types on both client-side (for immediate feedback) and server-side (for security)? I assume we should check both file extensions and MIME types to prevent malicious uploads.**
**Answer:** Yes on both client and server + MIME type checking

**Q4: Access Control - For secure download URLs, should we use time-limited signed URLs, or permanent URLs with middleware authentication checks? I'm assuming middleware checks would be simpler for the MVP.**
**Answer:** Permanent URLs with middleware authentication checks

**Q5: File Deletion - When content is removed, should we immediately delete the associated files, or implement a soft-delete with cleanup cron job (safer for accidental deletions)?**
**Answer:** Immediately delete the file

**Q6: CDN Optimization - For the MVP, should we skip CDN integration and serve files directly from the app, or is this a requirement from day one?**
**Answer:** No CDN in this MVP

**Q7: File Processing - Should we generate thumbnails or previews for uploaded files (e.g., PDF first page preview), or just store and serve the original files? I'm thinking thumbnails could wait for a later iteration.**
**Answer:** Generate PDF previews/thumbnails asynchronously

**Q8: Upload Progress & UX - Should we show upload progress bars and support drag-and-drop file uploads, or keep it simple with a basic file input? Also, should users be able to upload multiple files at once?**
**Answer:** No drag & drop, restrict to one file at a time

**Q9: Scope Exclusions - What should we explicitly leave out of this MVP? For example: file versioning, virus scanning, automated format conversion, file compression/optimization?**
**Answer:** Out of scope - file versioning, virus scanning, format conversion, compression/optimization

**Q10: Existing Code Reuse - Are there existing features in your codebase with similar patterns we should reference? For example: similar interface elements or UI components to re-use, comparable page layouts or navigation patterns, related backend logic or service objects, existing models or controllers with similar functionality?**
**Answer:** Reuse logic, patterns, code style & layout from Feature #2 (Content Submission System)

### Follow-up Questions

**Follow-up 1: For PDF previews/thumbnails mentioned in Q7, should we also generate thumbnails for PowerPoint files (PPT/PPTX)? If yes, where should the thumbnails be stored, and what naming convention should we use?**
**Answer:** Yes, generate thumbnails for PowerPoint files (PPT/PPTX) as well as PDFs (if not too complex). Thumbnails stored in same `/public/uploads/` directory with naming convention `{uuid}-thumb.jpg`.

**Follow-up 2: For the middleware authentication checks (Q4), should we allow only the content owner to download their files, or should any authenticated user be able to download any file?**
**Answer:** Allow only logged-in users to download files (any authenticated user can download any file).

**Follow-up 3: What specific file types should we support? I'm assuming: PowerPoint (PPT, PPTX), PDF. Should we also support Keynote, Google Slides exports, or other formats?**
**Answer:** Keep the same file types (PPT, PPTX, PDF).

**Follow-up 4: For MIME type validation, should we maintain the current allowed types or expand them?**
**Answer:** Maintain the current allowed MIME types (`application/pdf`, `application/vnd.ms-powerpoint`, `application/vnd.openxmlformats-officedocument.presentationml.presentation`).

**Follow-up 5: Since you mentioned no drag & drop, should we still show an upload progress indicator (loading spinner) or just block the UI until upload completes?**
**Answer:** Just a simple loading spinner is fine.

### Existing Code to Reference

**Similar Features Identified:**
- Feature: Content Submission System (Feature #2)
- Path: Reference logic, patterns, code style & layout from Feature #2
- Components to potentially reuse: Form layouts, validation patterns, user feedback mechanisms
- Backend logic to reference: File upload handling patterns, validation logic, error handling approaches

**Note for Spec Writer:** The spec-writer should examine Feature #2's implementation to maintain consistency in:
- Code organization and structure
- Validation approaches (client-side and server-side)
- Error handling patterns
- UI/UX patterns for form submissions
- File handling conventions

## Visual Assets

### Files Provided:
No visual files found in `/planning/visuals/` directory.

### Visual Insights:
No visual assets provided.

## Requirements Summary

### Functional Requirements

**File Upload:**
- Single file upload per action (no multi-file support)
- Maximum file size: 50MB
- Supported file types: PPT, PPTX, PDF
- Allowed MIME types: `application/pdf`, `application/vnd.ms-powerpoint`, `application/vnd.openxmlformats-officedocument.presentationml.presentation`
- Client-side validation for immediate user feedback
- Server-side validation for security (file extension + MIME type checking)
- Simple loading spinner during upload
- No drag-and-drop interface

**File Storage:**
- Storage location: `/public/uploads/` directory
- Uses Heroku's ephemeral filesystem for MVP
- Files stored with UUID-based naming
- Thumbnails stored alongside original files with `{uuid}-thumb.jpg` naming convention

**Thumbnail Generation:**
- Asynchronous thumbnail generation for PDF files
- Asynchronous thumbnail generation for PowerPoint files (PPT/PPTX)
- Thumbnail format: JPG
- Thumbnails stored in same `/public/uploads/` directory
- Skip thumbnail generation if conversion is too complex

**Access Control:**
- Permanent download URLs (not time-limited)
- Middleware authentication checks on download requests
- Any authenticated user can download any file
- Unauthenticated users cannot download files

**File Deletion:**
- Immediate file deletion when content is removed
- Delete both original file and associated thumbnail
- No soft-delete or grace period
- No file recovery mechanism

**File Serving:**
- Direct serving from application (no CDN for MVP)
- Static file serving through Heroku

### Reusability Opportunities

**From Feature #2 (Content Submission System):**
- Form validation patterns (client and server-side)
- File upload handling logic
- Error message display patterns
- Loading state management
- User feedback mechanisms
- Code organization structure
- Naming conventions
- API endpoint patterns

### Scope Boundaries

**In Scope:**
- Single file upload with size/type validation
- File storage in `/public/uploads/`
- Thumbnail generation for PDF and PowerPoint files
- Authentication-based access control
- Immediate file deletion
- Simple loading spinner UI
- Server-side and client-side validation
- MIME type verification

**Out of Scope:**
- File versioning
- Virus scanning
- Automated format conversion
- File compression/optimization
- CDN integration
- Drag-and-drop upload interface
- Multi-file upload
- Time-limited signed URLs
- File recovery/soft-delete
- Owner-only access restrictions
- AWS S3 integration (deferred post-MVP)
- File editing capabilities
- Batch operations

### Technical Considerations

**Storage:**
- Heroku ephemeral filesystem means files lost on dyno restart
- This is acceptable for MVP; AWS S3 migration planned for future
- Files accessible via public URLs but protected by middleware

**File Processing:**
- Thumbnail generation runs asynchronously to avoid blocking uploads
- May need background job processor (e.g., Sidekiq) or simple async task
- Graceful handling when thumbnail generation fails

**Validation:**
- Client-side: File extension and size check before upload
- Server-side: File extension, MIME type, and size verification
- Reject uploads that fail validation with clear error messages

**Security:**
- MIME type checking prevents file type spoofing
- Middleware authentication prevents unauthorized downloads
- File size limits prevent abuse/DoS
- No user-controlled filenames in storage (use UUIDs)

**Integration Points:**
- Integrates with existing authentication system
- Follows patterns from Feature #2 (Content Submission System)
- May need to update Content model to track associated files
- Deletion hooks when content is removed

**Performance:**
- 50MB file size limit balances usability and server load
- Asynchronous thumbnail generation prevents blocking
- Direct file serving acceptable for MVP scale
