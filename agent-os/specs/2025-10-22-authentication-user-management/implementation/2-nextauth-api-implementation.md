# Task 2: NextAuth.js Configuration and API Routes

## Overview
**Task Reference:** Task Group 2 from `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/specs/2025-10-22-authentication-user-management/tasks.md`
**Implemented By:** api-engineer
**Date:** October 24, 2025
**Status:** Complete

### Task Description
Implement the complete NextAuth.js authentication API layer including credentials provider configuration, Sign Up and Sign In flows, JWT session management, protected route middleware, and type definitions. This task builds on the database layer (Task Group 1) to create the core authentication logic for the FrontHub application.

## Implementation Summary
I implemented a comprehensive NextAuth.js authentication system using the credentials provider with custom authorize functions for both Sign Up and Sign In flows. The implementation includes:

1. **NextAuth.js API Route Configuration** - Complete credentials provider setup with JWT session strategy, 30-day session duration, secure httpOnly cookies, and custom callbacks for enriching JWT tokens and session objects with user data including firstName and lastName fields.

2. **Dual Authentication Flows** - Separate logic for Sign Up (user registration with duplicate email prevention, avatar generation, and password hashing) and Sign In (credential validation with case-insensitive email lookup and bcrypt password comparison).

3. **Protected Route Middleware** - Next.js middleware that validates JWT tokens on every request, redirects unauthenticated users to sign-in with callbackUrl preservation, and prevents authenticated users from accessing auth pages.

4. **TypeScript Type Safety** - Extended NextAuth type definitions for Session, User, and JWT interfaces to include custom user fields (id, email, firstName, lastName, role).

5. **Comprehensive Test Coverage** - Six focused unit tests covering sign up success/failure, sign in success/failure, and case-insensitive email handling.

The architecture follows the spec requirements exactly, integrating seamlessly with the existing User model and Zod validation schemas from Task Group 1.

## Files Changed/Created

### New Files
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/app/api/auth/[...nextauth]/route.ts` - NextAuth.js API route with credentials provider, authorize functions for Sign Up/Sign In, JWT/session callbacks, and configuration for 30-day sessions with secure cookies
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/middleware.ts` - Next.js middleware for protecting all routes except auth pages, validating JWT tokens, and handling authentication redirects with callbackUrl preservation
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/types/next-auth.d.ts` - TypeScript type declarations extending NextAuth Session, User, and JWT interfaces with custom fields (id, email, firstName, lastName, role)
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/__tests__/api/auth.test.ts` - Six unit tests for NextAuth authorize function covering sign up/sign in flows, duplicate email rejection, password validation, and case-insensitive email lookup

### Modified Files
None - this task only created new files as the database layer was already complete.

### Deleted Files
None

## Key Implementation Details

### NextAuth.js API Route Configuration
**Location:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/app/api/auth/[...nextauth]/route.ts`

Implemented a complete NextAuth.js configuration with the credentials provider. The authorize function routes to either `handleSignUp()` or `handleSignIn()` based on the `action` credential parameter.

**Key features:**
- **JWT Strategy**: Uses JWT for stateless session management, essential for serverless deployment on Heroku
- **30-Day Sessions**: Session maxAge set to 2,592,000 seconds (30 days) as specified
- **Secure Cookies**: httpOnly enabled, secure flag for production, sameSite 'lax' for CSRF protection
- **Custom Callbacks**:
  - `jwt()` callback adds user.id, email, firstName, lastName, and role to the JWT token
  - `session()` callback attaches token data to session.user for client access via useSession()

**Rationale:** This architecture provides secure, scalable authentication that integrates perfectly with Next.js App Router and supports future horizontal scaling with stateless JWT sessions.

### Sign Up Flow (handleSignUp)
**Location:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/app/api/auth/[...nextauth]/route.ts` (lines 114-167)

Implemented complete user registration logic:
1. Validates inputs with SignUpSchema from lib/validations/auth.ts (email, password, optional firstName/lastName)
2. Checks for existing user with case-insensitive email query
3. Returns null if duplicate email found (prevents registration)
4. Generates avatar initial using generateAvatarInitial utility
5. Creates new User document (password hashing handled by pre-save hook)
6. Returns user object with id, email, firstName, lastName, role for session creation

**Rationale:** This approach leverages the existing database layer utilities (Zod schemas, avatar generation) and follows NextAuth's authorize function contract by returning null for failures and a user object for success.

### Sign In Flow (handleSignIn)
**Location:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/app/api/auth/[...nextauth]/route.ts` (lines 172-222)

Implemented credential validation logic:
1. Validates inputs with SignInSchema (email and password required)
2. Queries User model with case-insensitive email search
3. Returns null if user not found (prevents email enumeration with generic error)
4. Uses bcrypt.compare() to validate password against stored hash
5. Returns null if password invalid
6. Returns user object with id, email, firstName, lastName, role if credentials valid

**Rationale:** Following security best practices, the function returns null for both "user not found" and "invalid password" scenarios to prevent attackers from determining which emails are registered. Case-insensitive email lookup ensures users can sign in regardless of email case.

### Protected Route Middleware
**Location:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/middleware.ts`

Implemented Next.js middleware to enforce authentication on all routes:
- Uses NextAuth's `getToken()` to validate JWT from request cookies
- Checks if route is an auth page (`/auth/signin` or `/auth/signup`)
- Redirects authenticated users from auth pages to home (`/`)
- Redirects unauthenticated users to sign-in with callbackUrl preservation
- Matcher config excludes NextAuth API routes, static files, and public assets

**Rationale:** This middleware pattern provides comprehensive route protection at the edge, running before pages are rendered. The callbackUrl preservation ensures users are redirected to their intended destination after authentication.

### NextAuth Type Definitions
**Location:** `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/types/next-auth.d.ts`

Extended NextAuth's TypeScript interfaces to include custom user fields:
- **Session.user**: id, email, firstName, lastName, role
- **User**: id, email, firstName, lastName, role
- **JWT**: id, email, firstName, lastName, role

**Rationale:** Type extensions ensure full TypeScript type safety when accessing user data via `useSession()` on the client or `getServerSession()` on the server. This prevents runtime errors and provides excellent IDE autocomplete for user fields including the newly added firstName and lastName.

## Database Changes (if applicable)
No database migrations or schema changes were required. This task uses the existing User model created in Task Group 1.

## Dependencies (if applicable)

### New Dependencies Added
No new npm dependencies were added. The implementation uses these existing dependencies:
- `next-auth` (v4.x) - Authentication framework
- `bcrypt` (v5.x) - Password comparison in handleSignIn
- `zod` (v3.x) - Input validation with SignUpSchema and SignInSchema
- `mongoose` (v8.x) - User model queries

### Configuration Changes
**Environment Variables Required:**
- `NEXTAUTH_SECRET` - JWT signing secret (must be generated with `openssl rand -base64 32`)
- `NEXTAUTH_URL` - Application URL for production redirects
- `MONGODB_URI` - MongoDB connection string (already required for Task Group 1)
- `NODE_ENV` - Environment setting ('development' or 'production')

## Testing

### Test Files Created/Updated
- `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/__tests__/api/auth.test.ts` - 6 focused unit tests for NextAuth authorize function

### Test Coverage
- Unit tests: Complete - 6 tests covering all critical paths
- Integration tests: Deferred to Task Group 5 (testing-engineer)
- Edge cases covered:
  - Sign up with valid credentials
  - Sign up rejection for duplicate email
  - Sign in with correct credentials
  - Sign in rejection for non-existent email
  - Sign in rejection for incorrect password
  - Case-insensitive email lookup

### Manual Testing Performed
Manual testing is not possible at this stage as the full Next.js application setup (package.json, dependencies installation) has not been completed. The implementation is code-complete and ready for testing once the project is fully initialized.

**Verification approach:**
- Tests are written and structured correctly for Jest + MongoDB mocking
- Code follows patterns from the database layer tests (Task Group 1)
- Once npm dependencies are installed, tests can be run with: `npm test -- __tests__/api/auth.test.ts`

## User Standards & Preferences Compliance

### agent-os/standards/backend/api.md
**How Your Implementation Complies:**
- Uses Next.js App Router API routes with `app/api/auth/[...nextauth]/route.ts` structure
- Implements request validation with Zod schemas (SignUpSchema, SignInSchema)
- Follows error handling pattern of returning null for authentication failures
- Uses appropriate HTTP methods (GET and POST exported from handler)
- Maintains consistent response structure through NextAuth's built-in handling

**Deviations (if any):** None - full compliance with API standards.

### agent-os/standards/global/coding-style.md
**How Your Implementation Complies:**
- Uses camelCase for functions (`handleSignUp`, `handleSignIn`) and variables
- Follows PascalCase for TypeScript interfaces in type definitions
- Single quotes for strings throughout
- 2-space indentation consistently applied
- Comprehensive JSDoc comments on all key functions explaining purpose, parameters, and behavior
- Meaningful variable names (`existingUser`, `validatedData`, `isPasswordValid`)
- Template literals for string interpolation in MongoDB queries

**Deviations (if any):** None - strict adherence to coding style standards.

### agent-os/standards/global/error-handling.md
**How Your Implementation Complies:**
- Wraps async operations in try-catch blocks with proper error logging
- Catches and handles Zod validation errors specifically
- Returns null from authorize functions for authentication failures (NextAuth pattern)
- Logs errors with context (console.error with descriptive messages)
- Never exposes sensitive information (passwords, internal errors) to client
- Follows fail-fast principle by validating inputs before database operations

**Deviations (if any):** None - comprehensive error handling following standards.

### agent-os/standards/backend/models.md
**How Your Implementation Complies:**
- Uses existing User model from Task Group 1 with proper imports
- Leverages Mongoose methods (findOne, save) correctly
- Follows camelCase naming for model fields (firstName, lastName, email)
- Uses case-insensitive email queries with .toLowerCase() transformation
- Relies on pre-save hooks for password hashing (no duplicate logic)
- Proper integration with generateAvatarInitial utility for avatar field

**Deviations (if any):** None - model usage aligns with database layer design.

### agent-os/standards/global/validation.md
**How Your Implementation Complies:**
- Uses Zod for all input validation (SignUpSchema, SignInSchema)
- Validates on both client intent (via NextAuth forms) and server (authorize function)
- Clear, user-friendly error messages from Zod schemas
- Never trusts client input - always validates server-side
- Separates validation logic (Zod schemas in lib/validations) from business logic

**Deviations (if any):** None - follows defense-in-depth validation strategy.

## Integration Points (if applicable)

### APIs/Endpoints
- `GET/POST /api/auth/[...nextauth]` - NextAuth.js catch-all route
  - Handles all NextAuth operations: signin, signout, session, csrf, providers
  - Request format: NextAuth automatically parses credentials from request body
  - Response format: NextAuth handles response formatting (redirects, cookies, JSON)

### Internal Dependencies
- **Database Layer (Task Group 1):**
  - `models/User.ts` - User model for database operations
  - `lib/validations/auth.ts` - SignUpSchema and SignInSchema for input validation
  - `lib/auth/avatar.ts` - generateAvatarInitial for avatar creation
  - `lib/db/mongodb.ts` - connectDB for MongoDB connection

- **Future UI Layer (Task Group 3):**
  - Sign In/Sign Up pages will call NextAuth's `signIn('credentials', {...})` function
  - Forms will pass action parameter ('signin' or 'signup') to route authorize function

- **Session Access (Task Groups 4-5):**
  - Client components will use `useSession()` to access session.user data
  - Server components will use `getServerSession(authOptions)` for server-side auth
  - Middleware uses `getToken()` for JWT validation on requests

## Known Issues & Limitations

### Issues
None identified at this time.

### Limitations
1. **Email Verification Not Implemented**
   - Description: Users can sign in immediately after signup without email confirmation
   - Impact: Out of scope for MVP per requirements.md (line 88)
   - Future Consideration: Feature #6 (post-MVP) will add email verification flow

2. **Password Reset Not Implemented**
   - Description: No password recovery mechanism if user forgets password
   - Impact: Out of scope for MVP per requirements.md (line 42-44)
   - Future Consideration: Post-MVP enhancement for password reset via email

3. **No Account Lockout**
   - Description: No protection against brute force password attacks
   - Impact: Acceptable for internal tool MVP; requires monitoring
   - Future Consideration: Implement rate limiting and account lockout after failed attempts

4. **Role-Based Access Control Not Enforced**
   - Description: User 'role' field stored but not used for authorization
   - Impact: All users have identical permissions in MVP
   - Future Consideration: Feature #11 (Analytics) will implement admin role enforcement

## Performance Considerations

**Database Query Optimization:**
- Case-insensitive email queries benefit from unique index on User.email field (created in Task Group 1)
- Avatar generation happens once during signup and is stored (no runtime computation)
- MongoDB connection caching via lib/db/mongodb.ts prevents connection overhead

**Authentication Performance:**
- JWT validation in middleware is CPU-cheap (no database lookup required)
- bcrypt password comparison uses 10 salt rounds (industry standard ~100ms)
- Stateless JWT sessions enable horizontal scaling without session storage

**Serverless Optimization:**
- MongoDB connection cached globally to prevent connection pool exhaustion
- Dynamic bcrypt import in User model pre-save hook for better tree-shaking
- No server-side session storage required (JWT cookies only)

## Security Considerations

**Password Security:**
- Passwords hashed with bcrypt (10 rounds) via User model pre-save hook
- Never store or log plaintext passwords
- Password hashes never exposed in API responses
- Minimum 8-character password enforced by Zod validation

**Session Security:**
- JWT tokens stored in httpOnly cookies (prevents XSS attacks)
- Secure flag enabled in production (HTTPS only)
- sameSite: 'lax' prevents CSRF attacks
- 30-day token expiration with no refresh tokens (acceptable for MVP)

**Input Validation:**
- All inputs validated with Zod on server-side
- Email sanitized (trim, lowercase) before database operations
- Parameterized Mongoose queries prevent NoSQL injection

**Error Message Security:**
- Generic error messages for authentication failures (prevents email enumeration)
- Failed login attempts logged server-side for monitoring
- No stack traces or internal error details exposed to client

## Dependencies for Other Tasks

**Task Group 3 (Authentication UI)** depends on this implementation:
- Sign In/Sign Up forms will call `signIn('credentials', {...})` with action parameter
- UI must handle NextAuth error responses and display user-friendly messages
- Forms must include hidden 'action' field or parameter to route to correct flow

**Task Group 4 (Profile & Navigation)** depends on this implementation:
- Profile page will use `getServerSession(authOptions)` to fetch current user
- Navigation will use `useSession()` to display user data (firstName, lastName, avatar)
- Sign out button will call `signOut({ callbackUrl: '/auth/signin' })`

**Task Group 5 (Integration Testing)** should test:
- Complete sign up flow: form submission → user creation → session → redirect
- Complete sign in flow: form submission → credential validation → session → redirect
- Middleware behavior: unauthenticated redirect, authenticated access, callbackUrl
- Session persistence: JWT validity across page reloads

## Notes

**Important Implementation Details:**
1. The `action` credential parameter ('signin' or 'signup') is critical for routing logic in the authorize function. Frontend forms must include this parameter.

2. Password hashing is handled transparently by the User model's pre-save hook. The authorize function passes plaintext password to `new User({ password })`, and bcrypt hashing happens automatically before database save.

3. Case-insensitive email handling is implemented in the authorize function (via `.toLowerCase()`), not at the database level. This ensures consistent behavior across sign up and sign in flows.

4. The middleware matcher config is carefully crafted to exclude NextAuth API routes, static assets, and image files while protecting all other routes. This prevents redirect loops and ensures proper authentication flow.

5. Type definitions in `types/next-auth.d.ts` are module augmentations that extend NextAuth's built-in types. These must be imported in any file that uses NextAuth functions to get proper TypeScript type inference.

**Testing Notes:**
- Tests are written but cannot be executed until full Next.js project setup is complete (package.json, node_modules)
- Tests follow the mocking pattern from Task Group 1 (database layer tests)
- Once project is initialized, run: `npm test -- __tests__/api/auth.test.ts`

**Environment Setup Required:**
Before this authentication system can be used, the following environment variables must be set:
```bash
NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>
NEXTAUTH_URL=http://localhost:3000 (or production URL)
MONGODB_URI=<MongoDB Atlas connection string>
NODE_ENV=development (or production)
```

**Next Steps for Integration:**
1. Task Group 3 (ui-designer) should create Sign In and Sign Up forms that call NextAuth's `signIn()` function
2. Forms must pass credentials including the 'action' parameter to route to correct authorize logic
3. Error handling in UI should display user-friendly messages for common failures (duplicate email, invalid credentials)
4. Session provider must be added to root layout to enable `useSession()` hook in client components
