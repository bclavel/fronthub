# Specification: Authentication & User Management

## Goal
Implement a secure, email-based authentication system using NextAuth.js with credentials provider, MongoDB user storage, and protected route middleware to control access to FrontHub's internal resources, enabling user identification for future content authorship and personalization features.

## User Stories
- As a Front-End developer at Ekino, I want to sign up with my email and password so that I can access FrontHub's internal learning resources
- As a registered user, I want to sign in with my credentials so that I can view and contribute content to the platform
- As a logged-in user, I want my session to persist for 30 days so that I don't need to log in repeatedly
- As a user, I want to view my profile information (email, firstName, lastName, avatar, join date) so that I can verify my account details
- As a user attempting to access protected content, I want to be redirected to the sign-in page so that I understand authentication is required
- As a logged-in user on the auth pages, I want to be redirected to the dashboard so that I can access the main application

## Core Requirements

### Functional Requirements
- Email/password registration with optional firstName and lastName fields
- Email/password authentication for existing users
- Session management with 30-day expiration using JWT tokens
- Protected route middleware enforcing authentication on all non-auth routes
- View-only profile page displaying user information
- Automatic avatar initial generation from firstName and lastName or email fallback
- Case-insensitive email handling for login
- Clear, user-friendly validation and error messages
- Secure password storage using bcrypt hashing

### Non-Functional Requirements
- Password security: bcrypt with 10 salt rounds, minimum 8 characters
- Session security: httpOnly cookies, secure flag in production, sameSite: 'lax'
- Database performance: unique index on email field for fast lookups
- Horizontal scalability: JWT-based sessions (no server-side session storage)
- WCAG 2.1 Level AA compliance for all authentication UI
- Form accessibility: proper labels, keyboard navigation, error announcements
- Mobile-responsive authentication pages with touch-friendly targets
- Loading states and disabled buttons during submission

## Visual Design
No visual mockups provided. Implementation should follow standard authentication UI patterns:
- Clean, centered card layout on minimal background
- Clear visual hierarchy with headings and form sections
- Consistent spacing using Tailwind CSS utility classes
- shadcn/ui components (Form, Input, Button, Card) for design consistency
- Responsive breakpoints: mobile-first, tablet (md:), desktop (lg:)
- Professional appearance suitable for internal enterprise tools
- Visible focus indicators for keyboard navigation
- Error states with red text and field highlights

## Reusable Components

### Existing Code to Leverage
No existing authentication code in this greenfield project. This feature establishes foundational patterns.

### New Components Required
- Sign In form component with email/password fields
- Sign Up form component with email/password/firstName/lastName fields
- Profile display component showing user information
- Avatar initial component (circular display with generated initials)
- Authentication layout wrapper for centered card design
- Form field components with validation error display
- Protected route wrapper/HOC for client components
- Auth context provider for accessing current user data

### Rationale for New Components
This is the first feature in a greenfield application. All authentication components must be created from scratch. These components will establish patterns for:
- Form handling with React Hook Form and Zod validation
- Error message display and user feedback
- Layout patterns for focused task flows
- Authentication state management throughout the app

## Technical Approach

### Database: User Model Schema
- MongoDB collection: `users`
- Mongoose ODM for schema definition and validation
- Fields:
  - `_id`: ObjectId (auto-generated)
  - `email`: String (required, unique, lowercase, indexed, regex validation)
  - `password`: String (required, hashed with bcrypt, min 8 characters)
  - `firstName`: String (optional, trimmed, default empty string)
  - `lastName`: String (optional, trimmed, default empty string)
  - `avatar`: String (generated initial, e.g., "BC" from "Benoit Clavel", stored not computed)
  - `role`: Enum ['user', 'admin'] (default: 'user', not enforced in MVP)
  - `createdAt`: Date (auto-generated via timestamps)
  - `updatedAt`: Date (auto-generated via timestamps)
- Indexes: unique index on `email` for performance and duplicate prevention
- Pre-save hook: hash password if modified, generate avatar initial on creation

### API: Authentication Endpoints
**NextAuth.js API Route**: `/api/auth/[...nextauth]/route.ts`
- Uses NextAuth.js credentials provider
- Implements custom `authorize()` function for email/password verification
- JWT strategy for session management (not database sessions)
- Custom callbacks:
  - `jwt()`: Adds user ID, email, name, and role to JWT token
  - `session()`: Attaches user data to session object for client access

**Sign Up Logic** (within authorize or separate helper):
- Validate email format and password length with Zod
- Check for existing user by email (case-insensitive)
- Hash password with bcrypt (10 rounds)
- Generate avatar initial from firstName and lastName (or email if not provided)
- Create user document in MongoDB
- Return user object for session creation

**Sign In Logic** (within authorize):
- Validate email and password presence with Zod
- Query MongoDB for user by email (case-insensitive, indexed)
- Compare provided password with hashed password using bcrypt.compare()
- Return user object if valid, null otherwise

### Frontend: UI Components and Pages
**Authentication Pages** (App Router structure):
- `/app/auth/signin/page.tsx`: Sign In page
  - Form with email and password fields
  - Link to Sign Up page
  - Client-side validation with Zod
  - Loading state during submission
  - Error message display
- `/app/auth/signup/page.tsx`: Sign Up page
  - Form with email, password, firstName, and lastName fields
  - Link to Sign In page
  - Client-side validation with Zod
  - Loading state during submission
  - Error message display

**Profile Page**:
- `/app/profile/page.tsx`: User profile view
  - Display avatar initial in circular badge
  - Show email (non-editable)
  - Show firstName and lastName if provided
  - Show "Member since" with formatted creation date
  - No edit functionality (view-only)

**Shared Components**:
- Authentication layout with centered card design
- Form components using React Hook Form + shadcn/ui
- Avatar initial display component
- Navigation bar with user avatar and sign-out button

**Middleware**: `/middleware.ts`
- Check for valid session token on all requests
- Redirect unauthenticated users to `/auth/signin` for protected routes
- Redirect authenticated users to `/` from `/auth/*` routes
- Use NextAuth's `getToken()` helper for JWT validation
- Matcher config: protect all routes except `/auth/signin` and `/auth/signup`

### Testing: Coverage Requirements
**Unit Tests** (Jest + React Testing Library):
- Zod validation schemas (email format, password length)
- Avatar initial generation logic (name parsing, fallback to email)
- Password hashing and comparison functions
- Form validation error messages

**Component Tests**:
- Sign In form: renders fields, validates input, handles submission
- Sign Up form: renders fields, validates input, handles submission
- Profile page: displays user data correctly
- Middleware: redirects unauthenticated users, allows authenticated access

**Integration Tests**:
- Sign Up flow: creates user in MongoDB, generates session, redirects to dashboard
- Sign In flow: validates credentials, creates session, redirects to dashboard
- Sign Out flow: clears session, redirects to sign-in page
- Protected route access: blocks unauthenticated, allows authenticated
- Session persistence: maintains session across page reloads
- Session expiration: redirects after 30 days

**API Route Tests** (MSW for mocking):
- NextAuth authorize function with valid credentials
- NextAuth authorize function with invalid credentials
- Duplicate email detection during sign up
- Case-insensitive email lookup
- Password hashing on user creation

## Out of Scope
- Password reset/recovery via email
- Email verification (users can log in immediately after signup)
- Social login providers (Google, GitHub, Microsoft)
- Two-factor authentication (2FA)
- Account deletion or deactivation
- Profile editing (change firstName, change lastName, update avatar, change password, change email)
- Role-based access control enforcement (admin vs user permissions)
- Email domain restriction (e.g., only @ekino.com addresses)
- "Remember Me" checkbox (30-day default session covers this)
- Password complexity requirements (uppercase, numbers, symbols)
- Account lockout after failed login attempts
- Audit logs for authentication events
- User profile image uploads (text-based initials only)

## Success Criteria
- Users can successfully register with email, password, and optional firstName/lastName
- Users can sign in with registered credentials
- Incorrect credentials show appropriate error messages
- Duplicate email registration prevented with clear error message
- All routes except `/auth/signin` and `/auth/signup` require authentication
- Unauthenticated access redirects to sign-in page with return URL
- Authenticated users redirected from auth pages to dashboard
- Sessions persist for 30 days and auto-expire thereafter
- Profile page displays email, firstName, lastName, avatar initial, and join date
- Passwords stored as bcrypt hashes (never plaintext)
- Email lookups are case-insensitive
- Avatar initials generated correctly (e.g., "Benoit" + "Clavel" -> "BC", "test@example.com" -> "TE")
- Form validation provides clear, inline error messages
- All authentication flows pass Jest unit and integration tests
- WCAG 2.1 Level AA accessibility compliance on all auth pages
- Mobile-responsive design works on devices 320px width and above

## Data Models and Schemas

### User Model (Mongoose Schema)
```typescript
// models/User.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  avatar: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  },
  firstName: {
    type: String,
    trim: true,
    default: ''
  },
  lastName: {
    type: String,
    trim: true,
    default: ''
  },
  avatar: {
    type: String,
    default: function() {
      // Generate initial from firstName and lastName, or email as fallback
      if (this.firstName && this.lastName) {
        return `${this.firstName[0]}${this.lastName[0]}`.toUpperCase();
      }
      if (this.firstName) {
        return this.firstName.substring(0, 2).toUpperCase();
      }
      if (this.lastName) {
        return this.lastName.substring(0, 2).toUpperCase();
      }
      return this.email.substring(0, 2).toUpperCase();
    }
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, {
  timestamps: true
});

// Index for faster email lookups during sign in
UserSchema.index({ email: 1 });

// Pre-save hook to hash password before storing
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const bcrypt = await import('bcrypt');
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (error) {
    next(error as Error);
  }
});

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
```

### Zod Validation Schemas
```typescript
// lib/validations/auth.ts
import { z } from 'zod';

export const SignUpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  firstName: z.string().trim().optional(),
  lastName: z.string().trim().optional()
});

export const SignInSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
export type SignInInput = z.infer<typeof SignInSchema>;
```

### NextAuth JWT Token Type
```typescript
// types/next-auth.d.ts
import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      firstName?: string;
      lastName?: string;
      role: 'user' | 'admin';
    }
  }

  interface User {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: 'user' | 'admin';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: 'user' | 'admin';
  }
}
```

## API Endpoints and Authentication Flows

### NextAuth.js Configuration
**File**: `/app/api/auth/[...nextauth]/route.ts`

**Configuration**:
- Provider: credentials
- Strategy: jwt (required for serverless deployment on Heroku)
- Session maxAge: 2,592,000 seconds (30 days)
- Cookies: httpOnly, secure (production), sameSite: 'lax'

**Authorize Function Flow**:
1. Receive credentials (email, password, action: 'signin' | 'signup')
2. Validate inputs with Zod schema
3. If action is 'signup':
   - Check if email exists (case-insensitive query)
   - If exists, return null with error
   - Hash password with bcrypt
   - Create user in MongoDB with generated avatar initial
   - Return user object
4. If action is 'signin':
   - Query MongoDB for user by email (case-insensitive)
   - If not found, return null
   - Compare password with bcrypt.compare()
   - If invalid, return null
   - Return user object

**JWT Callback**:
- Add user.id, user.email, user.name, user.role to token
- Return enhanced token

**Session Callback**:
- Attach token data to session.user
- Return session with user data

### Authentication Flow Diagrams

**Sign Up Flow**:
1. User visits `/auth/signup`
2. User enters email, password, optional firstName and lastName
3. Client validates with Zod (inline errors)
4. User submits form
5. Client calls `signIn('credentials', { email, password, firstName, lastName, action: 'signup' })`
6. NextAuth calls authorize function
7. Authorize validates, checks duplicate email, hashes password, creates user with avatar
8. NextAuth generates JWT session token, sets httpOnly cookie
9. NextAuth redirects to `/` (dashboard)

**Sign In Flow**:
1. User visits `/auth/signin` (or redirected from protected route)
2. User enters email and password
3. Client validates with Zod (inline errors)
4. User submits form
5. Client calls `signIn('credentials', { email, password, action: 'signin' })`
6. NextAuth calls authorize function
7. Authorize queries user by email, compares password hash
8. If valid: NextAuth generates JWT token, sets cookie, redirects to `/`
9. If invalid: Returns error, displays "Incorrect email or password"

**Protected Route Access**:
1. User navigates to protected route (e.g., `/dashboard`)
2. Middleware intercepts request
3. Middleware calls `getToken()` to validate JWT from cookie
4. If token valid: Allow request, attach user to context
5. If token invalid/missing: Redirect to `/auth/signin?callbackUrl=/dashboard`

**Sign Out Flow**:
1. User clicks "Sign Out" in navigation
2. Client calls `signOut({ callbackUrl: '/auth/signin' })`
3. NextAuth clears session cookie
4. User redirected to sign-in page

### API Response Formats

**Successful Sign Up/Sign In**:
- NextAuth handles response internally
- Sets session cookie
- Redirects to callbackUrl or default URL

**Failed Authentication** (via NextAuth error callback):
```typescript
{
  error: "CredentialsSignin",
  message: "Incorrect email or password. Please try again."
}
```

**Validation Errors** (caught before NextAuth call):
```typescript
{
  errors: {
    email: "Please enter a valid email address",
    password: "Password must be at least 8 characters long"
  }
}
```

**Duplicate Email Error** (from authorize function):
```typescript
{
  error: "EmailExists",
  message: "This email is already registered. Please sign in instead."
}
```

## UI/UX Specifications

### Sign In Page (`/app/auth/signin/page.tsx`)
**Layout**:
- Centered card (max-width: 400px) on light background
- Card padding: 8 units (Tailwind p-8)
- Card shadow: medium (Tailwind shadow-md)
- Responsive: full width on mobile with horizontal padding

**Content Structure**:
- Heading (h1): "Sign In to FrontHub" (text-2xl font-bold mb-6)
- Form with two fields and submit button
- Link to Sign Up page below form
- Error message area above form (if present)

**Form Fields**:
1. Email input:
   - Label: "Email"
   - Placeholder: "you@example.com"
   - Type: email
   - Autocomplete: email
   - Required: true
   - Accessible name: from label
2. Password input:
   - Label: "Password"
   - Placeholder: "Enter your password"
   - Type: password
   - Autocomplete: current-password
   - Required: true
   - Accessible name: from label

**Submit Button**:
- Text: "Sign In"
- Full width
- Primary color styling
- Loading state: "Signing in..." with spinner
- Disabled during submission

**Navigation Link**:
- Text: "Don't have an account? Sign up"
- Link to `/auth/signup`
- Styled as secondary/muted text with underline on hover

**Error Display**:
- Red text (text-red-600)
- Displayed above form, below heading
- Rounded background (bg-red-50) with padding
- Icon (optional): error/warning icon from Lucide React

### Sign Up Page (`/app/auth/signup/page.tsx`)
**Layout**: Same as Sign In page

**Content Structure**:
- Heading (h1): "Create Your FrontHub Account"
- Form with three fields and submit button
- Link to Sign In page below form

**Form Fields**:
1. Email input: Same as Sign In
2. Password input: Same as Sign In (autocomplete: new-password)
3. First Name input:
   - Label: "First Name (optional)"
   - Placeholder: "Your first name"
   - Type: text
   - Autocomplete: given-name
   - Required: false
   - Accessible name: from label
4. Last Name input:
   - Label: "Last Name (optional)"
   - Placeholder: "Your last name"
   - Type: text
   - Autocomplete: family-name
   - Required: false
   - Accessible name: from label

**Submit Button**:
- Text: "Create Account"
- Full width
- Primary color styling
- Loading state: "Creating account..." with spinner
- Disabled during submission

**Navigation Link**:
- Text: "Already have an account? Sign in"
- Link to `/auth/signin`

### Profile Page (`/app/profile/page.tsx`)
**Layout**:
- Container with max-width: 800px
- Centered horizontally
- Padding: 8 units on all sides

**Content Structure**:
- Page heading (h1): "My Profile" (text-3xl font-bold mb-8)
- Profile card with avatar and information
- No edit buttons or forms

**Profile Card**:
- White background with border
- Padding: 6 units
- Shadow: small (shadow-sm)
- Rounded corners

**Avatar Section**:
- Circular badge with generated initials
- Size: 96px x 96px (w-24 h-24)
- Background: primary color
- Text: white, 2xl font size, bold
- Centered within card header

**Information Display**:
- Email field:
  - Label: "Email" (text-sm font-medium text-gray-500)
  - Value: user.email (text-base text-gray-900)
- First Name field (if provided):
  - Label: "First Name" (text-sm font-medium text-gray-500)
  - Value: user.firstName (text-base text-gray-900)
- Last Name field (if provided):
  - Label: "Last Name" (text-sm font-medium text-gray-500)
  - Value: user.lastName (text-base text-gray-900)
- Member since field:
  - Label: "Member since" (text-sm font-medium text-gray-500)
  - Value: formatted date (text-base text-gray-900)
  - Format: "Month Day, Year" (e.g., "October 22, 2025")

**Spacing**:
- Avatar: mb-6
- Each info field: space-y-2, mb-4 between fields

### Navigation Bar (Authenticated Users)
**Layout**:
- Fixed or sticky top navigation
- Full width
- Background: white with bottom border
- Padding: 4 units vertical, responsive horizontal

**Content**:
- Left: FrontHub logo/text
- Right: User avatar with firstName/lastName and dropdown
- Responsive: collapse to hamburger menu on mobile

**User Menu**:
- Trigger: Avatar initial badge or name
- Dropdown items:
  - Link to profile page: "My Profile"
  - Sign out button: "Sign Out"
- Keyboard accessible
- Focus management

**Avatar Badge in Nav**:
- Size: 40px x 40px (w-10 h-10)
- Same styling as profile page avatar (scaled down)
- Clickable/tappable with minimum 44x44 touch target

### Responsive Breakpoints
- Mobile (default): < 768px
  - Full-width cards with horizontal padding
  - Stacked navigation items
  - Larger touch targets (min 44x44)
- Tablet (md): 768px - 1024px
  - Centered cards with max-width
  - Horizontal navigation
- Desktop (lg): > 1024px
  - Same as tablet with more generous spacing

### Accessibility Requirements
- All form inputs have associated labels (for attribute)
- Focus indicators visible on all interactive elements
- Color contrast ratios meet WCAG AA (4.5:1 for normal text)
- Error messages announced by screen readers (aria-live)
- Form validation errors linked to fields (aria-describedby)
- Keyboard navigation: Tab, Shift+Tab, Enter, Escape
- Skip to main content link (optional, nice-to-have)
- Semantic HTML: nav, main, header, footer
- Page titles descriptive and unique

## Security Considerations

### Password Security
- Hash all passwords with bcrypt before storing in MongoDB
- Use 10 salt rounds for bcrypt (balance security and performance)
- Never store plaintext passwords
- Never expose password hashes in API responses
- Validate password length (min 8 chars) on client and server
- No password complexity requirements in MVP (for simplicity)

### Session Security
- Use JWT tokens stored in httpOnly cookies (prevents XSS)
- Set secure flag in production (HTTPS only)
- Set sameSite: 'lax' to prevent CSRF
- Store JWT secret in environment variable (NEXTAUTH_SECRET)
- Token expiration: 30 days
- No refresh tokens in MVP (JWT expiration serves as session timeout)

### Input Validation and Sanitization
- Validate all inputs with Zod on client and server
- Sanitize email input (trim, lowercase)
- Prevent NoSQL injection by using Mongoose parameterized queries
- Never trust client-side validation alone

### Database Security
- Use unique index on email to prevent race conditions
- Store MongoDB connection string in environment variable
- Use MongoDB Atlas IP whitelisting (production)
- Handle MongoDB errors gracefully without exposing details

### Error Message Security
- Don't reveal whether email exists during sign-in (same error for invalid email or password)
- Provide specific errors only for validation (not business logic)
- Log security events server-side (failed login attempts, duplicate registrations)
- Don't expose stack traces in production

### Environment Variables Required
- `NEXTAUTH_SECRET`: Random string for JWT signing (generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL`: Application URL (for production redirects)
- `MONGODB_URI`: MongoDB Atlas connection string
- `NODE_ENV`: 'development' or 'production' (affects error verbosity)

## Testing Requirements

### Unit Tests (Jest)
**Validation Schema Tests**:
- SignUpSchema validates correct email formats
- SignUpSchema rejects invalid email formats
- SignUpSchema validates password min length (8 chars)
- SignUpSchema accepts optional name field
- SignInSchema validates required email and password

**Avatar Generation Tests**:
- Generates correct initials from firstName and lastName (e.g., "John" + "Doe" -> "JD")
- Generates initial from firstName only when lastName is empty (e.g., "John" -> "JO")
- Generates initial from lastName only when firstName is empty (e.g., "Doe" -> "DO")
- Falls back to email initials when both firstName and lastName are empty
- Handles edge cases (special characters, numbers, extra spaces)

**Password Hashing Tests**:
- Hashes password before saving to database
- bcrypt.compare validates correct password
- bcrypt.compare rejects incorrect password
- Doesn't rehash unchanged password on update

### Component Tests (React Testing Library)
**Sign In Form**:
- Renders email and password fields
- Displays validation errors for invalid email
- Displays validation error for short password
- Calls signIn on form submission
- Disables submit button during loading
- Shows loading text during submission
- Displays error message on failed authentication

**Sign Up Form**:
- Renders email, password, firstName, and lastName fields
- Validates all fields on submission
- Calls signIn with action: 'signup'
- Handles duplicate email error
- Shows success message on successful registration

**Profile Page**:
- Displays user email correctly
- Displays user firstName and lastName if provided
- Shows "Member since" with formatted date
- Renders avatar initial badge
- Accessible to screen readers

### Integration Tests
**Sign Up Flow**:
- User submits valid sign-up form
- User document created in MongoDB
- Password is hashed in database
- Avatar initial is generated
- Session cookie is set
- User redirected to dashboard
- User can access protected routes

**Sign In Flow**:
- User submits valid sign-in form
- Password compared with hash in database
- Session cookie is set on successful auth
- User redirected to dashboard or callbackUrl
- Failed auth shows error message
- Email lookup is case-insensitive

**Session Persistence**:
- Session persists after page reload
- Session data accessible in components
- Middleware validates session on protected routes
- Expired session redirects to sign-in

**Protected Route Access**:
- Unauthenticated request redirects to sign-in
- Authenticated request allows access
- callbackUrl preserved in redirect
- Middleware allows auth pages without redirect loop

### API Route Tests (MSW Mocking)
**NextAuth Authorize Function**:
- Returns user object for valid sign-up
- Returns null for duplicate email
- Returns user object for valid sign-in
- Returns null for non-existent email
- Returns null for incorrect password
- Handles MongoDB connection errors gracefully

### Test Coverage Goals
- Minimum 80% code coverage for auth-related code
- 100% coverage for critical paths (sign-up, sign-in, session validation)
- All happy paths and error paths tested
- Edge cases covered (empty strings, special characters, long inputs)

### Manual Testing Checklist
- Sign up with valid credentials works
- Sign up with existing email shows error
- Sign in with valid credentials works
- Sign in with wrong password shows error
- Session persists after browser refresh
- Sign out clears session and redirects
- Unauthenticated access redirects to sign-in
- Authenticated users can't access auth pages
- Profile page shows correct information
- Mobile responsive design works on iPhone/Android
- Keyboard navigation works throughout
- Screen reader announces errors and labels

## Performance Considerations

### Database Optimization
- Unique index on email field enables fast O(log n) lookups during sign-in
- Case-insensitive queries use collation or regex with index
- Connection pooling via Mongoose (default 10 connections)
- Cached database connection in serverless environment

### Authentication Performance
- bcrypt salt rounds set to 10 (industry standard, ~100ms per hash)
- JWT validation is CPU-cheap (no database lookup)
- Middleware validates session once per request (fast)
- Avatar initials stored at creation time (no runtime computation)

### Frontend Optimization
- Auth pages use client components only where needed
- Form validation runs client-side first (instant feedback)
- Server-side validation as final gate (security)
- Minimal JavaScript bundle for auth pages
- Leverage Next.js code splitting

### Scalability Considerations
- JWT sessions scale horizontally (stateless)
- No server-side session storage required
- MongoDB Atlas auto-scaling for user storage
- Heroku horizontal scaling via dynos
- NextAuth.js designed for serverless environments

## Implementation Notes

### File Structure
```
app/
  api/
    auth/
      [...nextauth]/
        route.ts          # NextAuth.js configuration and handlers
  auth/
    signin/
      page.tsx            # Sign In page
    signup/
      page.tsx            # Sign Up page
    layout.tsx            # Auth layout (centered card)
  profile/
    page.tsx              # User profile view-only page
  layout.tsx              # Root layout with nav bar
middleware.ts             # Protected route middleware

lib/
  db/
    mongodb.ts            # MongoDB connection utility
  validations/
    auth.ts               # Zod schemas for auth forms
  auth/
    avatar.ts             # Avatar initial generation logic

models/
  User.ts                 # Mongoose User schema and model

components/
  auth/
    SignInForm.tsx        # Sign In form component
    SignUpForm.tsx        # Sign Up form component
    AuthCard.tsx          # Centered card wrapper
  profile/
    ProfileDisplay.tsx    # Profile information display
    AvatarBadge.tsx       # Circular avatar initial badge
  nav/
    Navbar.tsx            # Navigation bar with user menu
    UserMenu.tsx          # Dropdown menu for authenticated user

types/
  next-auth.d.ts          # NextAuth type extensions

.env.local                # Environment variables (not in git)
```

### Development Sequence
1. Set up MongoDB connection and User model
2. Configure NextAuth.js with credentials provider
3. Implement Sign Up page and form validation
4. Implement Sign In page and form validation
5. Create middleware for protected routes
6. Build profile page with avatar display
7. Add navigation bar with user menu
8. Implement sign-out functionality
9. Write unit tests for validation and utilities
10. Write component tests for forms and pages
11. Write integration tests for auth flows
12. Manual testing on multiple devices and browsers
13. Accessibility audit with axe and screen reader

### Environment Setup
1. Create MongoDB Atlas cluster and database
2. Generate NEXTAUTH_SECRET: `openssl rand -base64 32`
3. Create `.env.local` file with required variables
4. Install dependencies: `pnpm install`
5. Run development server: `pnpm dev`
6. Access at `http://localhost:3000`

### Deployment Checklist
- Set environment variables on Heroku
- Enable HTTPS (Heroku provides automatically)
- Verify secure cookies work in production
- Test sign-up, sign-in, and session persistence
- Monitor error logs for authentication issues
- Set up MongoDB Atlas IP whitelist for Heroku IPs

## Dependencies Required

### Production Dependencies
- `next`: ^14.x (framework)
- `react`: ^18.x (UI library)
- `react-dom`: ^18.x (React DOM renderer)
- `next-auth`: ^4.x (authentication)
- `mongoose`: ^8.x (MongoDB ODM)
- `bcrypt`: ^5.x (password hashing)
- `zod`: ^3.x (validation)
- `react-hook-form`: ^7.x (form handling)
- `@hookform/resolvers`: ^3.x (Zod integration)
- `tailwindcss`: ^3.x (styling)
- `lucide-react`: ^0.x (icons)
- `shadcn/ui`: (various components via CLI)

### Development Dependencies
- `typescript`: ^5.x (type checking)
- `@types/react`: ^18.x (React types)
- `@types/node`: ^20.x (Node types)
- `@types/bcrypt`: ^5.x (bcrypt types)
- `jest`: ^29.x (testing framework)
- `@testing-library/react`: ^14.x (component testing)
- `@testing-library/jest-dom`: ^6.x (DOM matchers)
- `@testing-library/user-event`: ^14.x (user interaction testing)
- `msw`: ^2.x (API mocking)
- `eslint`: ^8.x (linting)
- `prettier`: ^3.x (formatting)

## Future Enhancements (Post-MVP)
- Password reset via email (Feature #6 dependency)
- Email verification on sign-up
- Profile editing (change firstName, change lastName, update avatar, change password)
- Avatar image upload replacing text-based initials
- Social login providers (Google, GitHub)
- Two-factor authentication (2FA)
- Account deletion with confirmation
- Email domain restriction (@ekino.com only)
- Password complexity requirements (uppercase, numbers, symbols)
- Account lockout after failed attempts
- Audit log for authentication events
- Admin role enforcement and admin-only features
- User activity tracking (last login, login count)
- Password strength meter on sign-up
- "Remember this device" functionality
