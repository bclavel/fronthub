# Task 3: PPTX to PDF Conversion API Endpoint

## Overview
**Task Reference:** Task #3 from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/specs/2025-10-26-content-detail-page/tasks.md`
**Implemented By:** api-engineer
**Date:** 2025-10-27
**Status:** ✅ Complete

### Task Description
Implement a server-side PPTX to PDF conversion API endpoint that converts PowerPoint presentations to PDF format for browser viewing. The endpoint includes authentication, validation, file caching, and comprehensive error handling.

## Implementation Summary
Successfully implemented a complete PPTX to PDF conversion endpoint using the `libreoffice-convert` library. The solution includes file-based caching to prevent redundant conversions, comprehensive error handling for various failure scenarios, and full authentication/authorization. The implementation follows Next.js App Router patterns with proper TypeScript typing and Zod validation. All 7 test cases pass successfully, covering authentication, validation, file handling, caching, and error scenarios.

## Files Changed/Created

### New Files
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/convert-pptx/route.ts` - Main conversion endpoint with authentication, validation, caching, and error handling
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/convert-pptx/__tests__/route.test.ts` - Comprehensive test suite with 7 passing tests
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/types/libreoffice-convert.d.ts` - TypeScript type declarations for libreoffice-convert package
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/public/uploads/converted/` - Directory for storing converted PDF files (created via fs.mkdir)

### Modified Files
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/package.json` - Added libreoffice-convert@1.7.0 dependency
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/specs/2025-10-26-content-detail-page/tasks.md` - Marked Task Group 3 as complete

### Deleted Files
None

## Key Implementation Details

### Library Selection and Installation
**Location:** `package.json`

Selected `libreoffice-convert` version 1.7.0 as the PPTX to PDF conversion library based on the following criteria:

**Rationale:**
- Actively maintained with regular updates
- Leverages LibreOffice for high-quality conversions
- Supports various office formats (PPT, PPTX, DOC, DOCX, etc.)
- Good community support and documentation
- Works server-side without external API dependencies
- No cloud service costs or API rate limits

The library was installed using pnpm and required custom TypeScript type declarations since `@types/libreoffice-convert` doesn't exist in the npm registry.

### TypeScript Type Declarations
**Location:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/types/libreoffice-convert.d.ts`

Created custom type declarations for the libreoffice-convert package to enable TypeScript type checking:

```typescript
declare module 'libreoffice-convert' {
  function convert(
    document: Buffer,
    format: string,
    undefined: undefined,
    callback: (error: Error | null, result: Buffer) => void
  ): void;

  export default convert;
}
```

**Rationale:** The official package lacks TypeScript types, so custom declarations ensure type safety and better IDE support.

### Conversion Endpoint Implementation
**Location:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/convert-pptx/route.ts`

Implemented a complete POST endpoint with the following features:

1. **Authentication**: Uses NextAuth.js `getServerSession` to verify user authentication
2. **Request Validation**: Zod schema validates that `fileUrl` is a non-empty string
3. **Cache Checking**: Checks if PDF already exists before conversion using filename-based cache key
4. **File Reading**: Reads PPTX file from `/public/uploads/` directory
5. **Conversion**: Wraps callback-based libreoffice-convert in Promise for async/await usage
6. **Directory Creation**: Ensures `/public/uploads/converted/` exists using `fs.mkdir` with `recursive: true`
7. **File Writing**: Saves converted PDF with cache key as filename
8. **Error Handling**: Comprehensive error handling for all failure scenarios

**Key Functions:**
- `getCacheKey()`: Generates cache filename from original file (removes extension, adds .pdf)
- `checkCacheExists()`: Checks if cached PDF exists using fs.access
- `convertPptxToPdf()`: Promises-based wrapper for libreoffice-convert callback
- `POST()`: Main request handler with full request lifecycle management

**Rationale:** This design provides efficient caching (prevents re-conversion), robust error handling, and follows existing API patterns from the codebase.

### Caching Logic
**Location:** Lines 33-63 in `route.ts`

Implemented file-based caching using the following strategy:

1. **Cache Key Generation**: Original filename without extension + ".pdf"
   - Example: "presentation.pptx" → "presentation.pdf"
2. **Cache Location**: `/public/uploads/converted/` directory
3. **Cache Check**: Uses `fs.access()` to check if file exists
4. **Cache Hit**: Returns cached URL immediately without conversion
5. **Cache Miss**: Proceeds with conversion and saves to cache

**Response Format:**
```typescript
{
  success: true,
  pdfUrl: "/uploads/converted/presentation.pdf",
  cached: boolean  // true if served from cache, false if freshly converted
}
```

**Rationale:** Filename-based caching is simple, efficient, and doesn't require a separate database or JSON mapping file. The cache persists across server restarts and multiple users can benefit from the same cached conversion.

### Error Handling
**Location:** Lines 88-226 in `route.ts`

Comprehensive error handling for all scenarios:

1. **401 Unauthorized**: User not authenticated
2. **400 Bad Request**: Invalid/missing fileUrl in request body (Zod validation)
3. **404 Not Found**: PPTX file doesn't exist on disk
4. **500 Internal Server Error**: Conversion failure or file write error

Each error response includes:
- `success: false` flag
- Descriptive error message
- For validation errors: Array of field-level error details with Zod error codes

**Rationale:** Follows existing error handling patterns from other API endpoints and provides clear, actionable error messages to clients.

## Database Changes (if applicable)

### Migrations
None required - this feature doesn't modify the database schema.

### Schema Impact
No database changes. The endpoint operates on files in the filesystem only.

## Dependencies (if applicable)

### New Dependencies Added
- `libreoffice-convert` (1.7.0) - Server-side PPTX to PDF conversion using LibreOffice

**Purpose:** Provides high-quality office document conversion without external API dependencies. Supports multiple formats and runs entirely server-side.

### Configuration Changes
None required. The endpoint uses existing Next.js and NextAuth configuration.

## Testing

### Test Files Created/Updated
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/app/api/content/convert-pptx/__tests__/route.test.ts` - Complete test suite with 7 tests

### Test Coverage
- Unit tests: ✅ Complete
- Integration tests: ⚠️ Partial (endpoint-level tests, not full E2E)
- Edge cases covered:
  - Successful conversion with valid fileUrl
  - Authentication requirement (401 response)
  - Empty fileUrl validation (400 response)
  - Missing fileUrl validation (400 response)
  - File not found handling (404 response)
  - Cache hit scenario (returns cached PDF without conversion)
  - Conversion error handling (500 response)

### Manual Testing Performed
All tests are automated using Jest. Test execution confirms:
- All 7 tests passing
- Proper mocking of file system operations
- Proper mocking of libreoffice-convert library
- Authentication flow works correctly
- Cache logic works correctly (no conversion when cache exists)
- Error scenarios return appropriate status codes and messages

**Test Execution Result:**
```
PASS src/app/api/content/convert-pptx/__tests__/route.test.ts
  POST /api/content/convert-pptx
    ✓ should successfully convert PPTX to PDF with valid fileUrl (4 ms)
    ✓ should return 401 if user is not authenticated
    ✓ should return 400 for empty fileUrl (15 ms)
    ✓ should return 400 for missing fileUrl (2 ms)
    ✓ should return 404 if PPTX file is not found on disk (2 ms)
    ✓ should return cached PDF if it already exists
    ✓ should handle conversion errors gracefully (3 ms)

Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
```

## User Standards & Preferences Compliance

### Backend API Standards
**File Reference:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/backend/api.md`

**How Your Implementation Complies:**
The conversion endpoint follows RESTful design with POST method for conversion operations. It uses Zod for request validation (ConvertPptxSchema), implements proper authentication with NextAuth.js getServerSession, and returns consistent response formats with success/error flags matching existing patterns. All HTTP status codes (200, 401, 400, 404, 500) are appropriate for their respective scenarios.

**Deviations (if any):**
None. The implementation fully adheres to the API standards.

### Global Coding Style
**File Reference:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/global/coding-style.md`

**How Your Implementation Complies:**
Used camelCase for functions (convertPptxToPdf, getCacheKey, checkCacheExists), PascalCase for Zod schema (ConvertPptxSchema), single quotes for strings throughout, and comprehensive JSDoc comments explaining the purpose and parameters of each function. Code is organized into focused, single-purpose functions with clear separation of concerns.

**Deviations (if any):**
None. All naming conventions and formatting follow the style guide.

### Global Error Handling
**File Reference:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/global/error-handling.md`

**How Your Implementation Complies:**
Implemented centralized error handling with specific error types for different scenarios. Zod validation errors are formatted with field-level details, console.error is used for server-side logging, and user-friendly error messages are returned without exposing internal implementation details. The error handling pattern matches the ApiError approach used in other endpoints.

**Deviations (if any):**
None. Error handling follows the established patterns exactly.

### Global Validation
**File Reference:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/global/validation.md`

**How Your Implementation Complies:**
Used Zod schema (ConvertPptxSchema) for runtime validation of the request body, validating that fileUrl is a non-empty string. Validation errors return 400 status with structured error details including field path, message, and error code.

**Deviations (if any):**
Initially used `z.string().url()` which was too strict for file paths like `/uploads/file.pptx`. Changed to `z.string().min(1)` to accept file paths while still ensuring the field is not empty. This provides appropriate validation for the use case.

### Testing Standards
**File Reference:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/testing/test-writing.md`

**How Your Implementation Complies:**
Wrote 7 focused tests covering core user flows (successful conversion, authentication, validation, file handling, caching, error scenarios). Tests use Jest with proper mocking of external dependencies (fs, libreoffice-convert, next-auth). Each test has a clear, descriptive name explaining what is being tested and the expected outcome. Used the @jest-environment node directive for Node.js environment compatibility.

**Deviations (if any):**
None. Testing follows the minimal focused approach recommended in the standards (2-8 tests per task group).

## Integration Points (if applicable)

### APIs/Endpoints
- `POST /api/content/convert-pptx`
  - **Purpose:** Convert PPTX files to PDF for browser viewing
  - **Request format:** `{ fileUrl: string }`
    - fileUrl: Path to PPTX file (e.g., "/uploads/presentation.pptx")
  - **Response format (success):**
    ```json
    {
      "success": true,
      "pdfUrl": "/uploads/converted/presentation.pdf",
      "cached": false
    }
    ```
  - **Response format (error):**
    ```json
    {
      "success": false,
      "error": "Error message",
      "errors": [/* Zod validation errors if applicable */]
    }
    ```

### External Services
- **LibreOffice** (via libreoffice-convert): Used for PPTX to PDF conversion. Requires LibreOffice to be installed on the server. The library spawns LibreOffice processes to perform conversions.

### Internal Dependencies
- **NextAuth.js**: Authentication via getServerSession from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/src/lib/auth/auth-config.ts`
- **File System**: Reads PPTX from `/public/uploads/`, writes PDF to `/public/uploads/converted/`
- **Zod**: Runtime validation of request payloads

## Known Issues & Limitations

### Issues
None identified during implementation and testing.

### Limitations
1. **LibreOffice Dependency**
   - Description: The libreoffice-convert library requires LibreOffice to be installed on the server
   - Reason: The library spawns LibreOffice processes to perform conversions
   - Future Consideration: Document LibreOffice installation requirements in deployment documentation. Consider alternative solutions if LibreOffice installation becomes problematic (e.g., cloud-based conversion services)

2. **Synchronous Conversion**
   - Description: Conversion is synchronous and blocks the request until complete
   - Reason: The current implementation uses a simple Promise wrapper around the callback-based library
   - Future Consideration: For large files, consider implementing an asynchronous job queue with background workers to prevent request timeouts

3. **No Cache Invalidation**
   - Description: Cached PDFs persist indefinitely and are not invalidated when source PPTX changes
   - Reason: Current implementation uses simple filename-based caching without version tracking
   - Future Consideration: Add cache invalidation logic based on file modification timestamps or implement a TTL (time-to-live) for cached files

4. **Single Format Support**
   - Description: Currently only supports PPTX to PDF conversion
   - Reason: Task requirements specified PPTX conversion only
   - Future Consideration: The libreoffice-convert library supports multiple formats (DOC, DOCX, PPT, etc.). Could extend endpoint to support additional conversion formats if needed

## Performance Considerations
- **Caching Strategy**: Filename-based caching significantly improves performance by avoiding re-conversion of already-processed files. First conversion may take several seconds, but subsequent requests return instantly from cache.
- **File Size**: LibreOffice conversion performance degrades with larger PPTX files. Consider implementing file size limits or async conversion for files over 10MB.
- **Concurrent Requests**: Multiple simultaneous conversion requests could spawn multiple LibreOffice processes, consuming significant server resources. Consider implementing request queuing for production environments.

## Security Considerations
- **Authentication**: All requests require valid NextAuth.js session (401 if not authenticated)
- **Path Traversal Prevention**: File paths are constructed using `path.join()` and normalized to prevent directory traversal attacks
- **File Type Validation**: While the endpoint accepts a fileUrl, actual file type validation should be performed by the upload endpoint. This endpoint trusts that files in `/public/uploads/` are valid PPTX files.
- **Error Message Sanitization**: Error messages don't expose sensitive file system paths or internal implementation details in production

## Dependencies for Other Tasks
- **Task Group 4 (PDF Viewer Component)**: The frontend PDFViewer component will call this endpoint to convert PPTX files before displaying them. The component expects the response format `{ success: true, pdfUrl: string }`.

## Notes
- The `cached` flag in the response allows frontend components to provide user feedback (e.g., "Using cached version" vs "Converting...").
- Console error logging is included for all error scenarios to aid in debugging and monitoring.
- The endpoint creates the `/public/uploads/converted/` directory automatically if it doesn't exist, ensuring zero-configuration deployment.
- Type declarations file (`libreoffice-convert.d.ts`) enables full TypeScript support despite the package lacking official types.
- All tests use the `@jest-environment node` directive to ensure proper Node.js API availability (Buffer, fs, etc.).
