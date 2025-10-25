# Spec Requirements: Authentication & User Management

## Initial Description
Implement email-based authentication using NextAuth.js with credentials provider, create user profile schema in MongoDB, build protected routes middleware, and design basic profile page where users can view their account info and avatar.

## Product Context

### Product Mission Alignment
FrontHub is a centralized knowledge platform for Ekino's Front-End developers to share, explore, and reuse internal learning resources. This authentication feature serves as the foundation for:
- Controlling access to internal resources (presentations, demos, training materials)
- Attributing content to authors for recognition and visibility
- Enabling personalized experiences (user profiles, submitted content tracking)
- Supporting future collaboration features (comments, likes, user profiles)

### Roadmap Position
This is Feature #1 in the product roadmap, serving as the foundational layer that all subsequent features depend on. Without authentication, the platform cannot:
- Track content authorship
- Display user profiles
- Protect internal company resources
- Enable engagement features (likes, comments)
- Provide personalized dashboards

### Technical Stack Context
- Framework: Next.js with App Router
- Authentication: NextAuth.js (Auth.js) with credentials provider
- Database: MongoDB with Mongoose ODM
- Password Security: bcrypt for hashing
- Session Management: JWT tokens with secure httpOnly cookies
- Frontend: React with TypeScript, Tailwind CSS, shadcn/ui components
- Form Handling: React Hook Form with Zod validation

## Requirements Discussion

### First Round Questions

**Q1: Authentication Flow Clarification**
Should we implement both Sign Up (new user registration) and Sign In (existing user login) flows, or will users be provisioned through a different method (e.g., admin-created accounts)?

**Answer:** We need both Sign Up and Sign In flows. Users should be able to self-register with their company email.

**Q2: Password Requirements and Security**
What password complexity requirements should we enforce? Standard recommendations include minimum 8 characters with a mix of letters, numbers, and symbols. Should we implement password reset functionality in this MVP, or defer to post-MVP?

**Answer:** Minimum 8 characters is sufficient for the MVP. We can defer password reset to post-MVP for now. Focus on the core login/signup experience first.

**Q3: User Profile Data**
Beyond email and password, what user profile information should we collect during signup? The spec mentions viewing "account info and avatar" - should we collect name, avatar upload, job title, team, or keep it minimal for MVP?

**Answer:** For the MVP, collect: email (required), password (required), firstName (optional), and lastName (optional). Avatar can be a text-based initial for now (e.g., "BC" for "Benoit Clavel"). We can add image upload for avatars in a later iteration.

**Q4: Protected Routes Strategy**
Which pages/routes should require authentication? Should we have a public landing page explaining the service, or should the entire application be behind authentication? If mixed, what's public vs. protected?

**Answer:** The entire application should be protected. There should be no public routes except the login/signup pages. All content and features require authentication.

**Q5: Session Duration and Persistence**
How long should user sessions last? Should we implement "Remember Me" functionality, or use a standard session timeout (e.g., 7 days, 30 days)?

**Answer:** Standard 30-day session is fine. No need for explicit "Remember Me" checkbox - just keep sessions alive for 30 days by default.

**Q6: Profile Page Scope**
The profile page should display "account info and avatar" - should this MVP include the ability to edit profile information (change name, update avatar, change password), or is this purely view-only for now with editing deferred to a later phase?

**Answer:** View-only for the MVP. Users can see their email, firstName, lastName, and avatar initial. Editing functionality can be added later.

**Q7: Email Validation**
Should we validate that email addresses belong to a specific domain (e.g., @ekino.com), or allow any email format? Should we send email verification links, or allow immediate login after signup?

**Answer:** For the MVP, allow any email format - no domain restriction. This gives flexibility for testing. We can add domain validation later if needed.

**Q8: User Roles**
The tech stack mentions role management with 'user' and 'admin' roles. Should we implement role-based access control in this MVP (e.g., admin-only features), or treat all users equally for now?

**Answer:** All users should have the same permissions in the MVP. No admin features yet - we'll add role-based access control when we build admin analytics and moderation features later.

**Q9: Error Handling**
What error messages should users see for common scenarios like: email already exists, incorrect password, invalid email format, weak password?

**Answer:** Standard, user-friendly error messages:
- "This email is already registered. Please sign in instead."
- "Incorrect email or password. Please try again."
- "Please enter a valid email address."
- "Password must be at least 8 characters long."

**Q10: Out of Scope Confirmation**
Are there any features explicitly OUT OF SCOPE for this MVP that we should document? For example: social login (Google/GitHub), two-factor authentication, account deletion, password reset, email verification?

**Answer:** Out of scope for MVP: social login, two-factor authentication, account deletion, password reset (as mentioned earlier). Email verification is also out of scope - users can log in immediately after signup.

### Follow-up Questions

**Follow-up 1: Dashboard Landing Page Protection**
You mentioned "the entire application should be protected" - to clarify, when an authenticated user lands on the root route (/), should they see the Dashboard Landing Page (from Feature #3 in roadmap), or a different home page? And should this dashboard be protected, showing content only to authenticated users?

**Answer:** We should hide the rest of the content to unauthenticated users. Yes this dashboard should be to the root route of the navigation.

**Follow-up 2: Email Edit Restriction**
Since the profile page is view-only in the MVP, and email is a critical identifier for authentication, should we add a note that email addresses cannot be changed, or should we plan for email editing in post-MVP with proper verification flows?

**Answer:** For now, a user would not need to change their email since they will be using their company email that won't change. Post MVP we will implement the feature to edit the email.

**Follow-up 3: Post-MVP Admin User Access Control**
Since we're deferring role-based features, should we still store the 'role' field in the user schema (defaulting to 'user'), or remove it entirely until admin features are built?

**Answer:** For this MVP, no need to implement an email verification feature. The user can log in directly after sign in.

Note: This answer seems to address a clarification about email verification rather than the role field question. Interpreting this as confirmation to keep the schema simple for MVP - we'll include the role field in the schema with a default of 'user' for future extensibility, but won't implement role-based logic yet.

### Existing Code to Reference

**Similar Features Identified:**
No existing code for this project. This is a greenfield application starting with authentication as the foundational feature.

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
No mockups or wireframes were supplied. The implementation should follow standard authentication UI patterns:
- Clean, centered login/signup forms
- Clear field labels and validation feedback
- Minimal distraction on auth pages
- Professional appearance consistent with internal tools
- Leverage shadcn/ui components for consistency with the rest of the application

## Requirements Summary

### Functional Requirements

#### Authentication System
- Implement NextAuth.js with credentials provider for email/password authentication
- Create Sign Up flow for new user registration with email, password, and optional firstName/lastName
- Create Sign In flow for existing users with email and password
- Hash passwords using bcrypt before storing in MongoDB
- Generate JWT session tokens stored in secure httpOnly cookies
- Implement 30-day session duration (no explicit "Remember Me" checkbox)
- Support automatic session refresh for active users

#### User Schema (MongoDB)
```typescript
{
  _id: ObjectId,
  email: string (unique, required, case-insensitive),
  password: string (hashed with bcrypt, required),
  firstName: string (optional),
  lastName: string (optional),
  avatar: string (text-based initial derived from firstName/lastName or email, e.g., "BC"),
  role: 'user' | 'admin' (default: 'user', not enforced in MVP),
  createdAt: Date,
  updatedAt: Date
}
```

#### Password Requirements
- Minimum 8 characters
- No complexity requirements (letters, numbers, symbols optional) for MVP
- Client-side and server-side validation using Zod schemas
- Clear error message when password is too short

#### Email Validation
- Accept any valid email format (no domain restriction for MVP)
- No email verification required (immediate login after signup)
- Case-insensitive email storage and lookup
- Validate email format on both client and server

#### Protected Routes
- All application routes require authentication except:
  - `/auth/signin` (Sign In page)
  - `/auth/signup` (Sign Up page)
- Redirect unauthenticated users to `/auth/signin`
- Redirect authenticated users from auth pages to `/` (dashboard)
- Implement middleware to enforce authentication on all protected routes

#### Profile Page (View-Only)
- Display current user's profile information:
  - Email address (read-only)
  - First Name and Last Name (if provided during signup)
  - Avatar (text-based initial, e.g., "BC" for "Benoit Clavel")
  - Account creation date
- No edit functionality in MVP (deferred to Feature #6)
- Simple, clean layout using shadcn/ui components

#### Error Handling
- Display clear, user-friendly error messages for:
  - Email already registered: "This email is already registered. Please sign in instead."
  - Incorrect credentials: "Incorrect email or password. Please try again."
  - Invalid email format: "Please enter a valid email address."
  - Weak password: "Password must be at least 8 characters long."
  - Server errors: "Something went wrong. Please try again later."
- Show validation errors inline on form fields
- Prevent form submission until validation passes

#### User Roles
- Include `role` field in user schema (default: 'user')
- Do not implement role-based access control in MVP
- All users have identical permissions
- Admin features deferred to Feature #11 (Analytics & Insights)

### User Flows

#### Sign Up Flow
1. User navigates to `/auth/signup`
2. User enters email, password, and optionally firstName and lastName
3. Client-side validation checks email format and password length
4. On submit, server validates inputs and checks if email already exists
5. If email exists, show error: "This email is already registered. Please sign in instead."
6. If valid, hash password with bcrypt and create user document in MongoDB
7. Generate avatar initial from firstName and lastName (or first two letters of email if not provided)
8. Create session and redirect to `/` (dashboard landing page)

#### Sign In Flow
1. User navigates to `/auth/signin` (default landing page for unauthenticated users)
2. User enters email and password
3. Client-side validation ensures fields are not empty
4. On submit, server queries MongoDB for user by email (case-insensitive)
5. If user not found or password doesn't match, show error: "Incorrect email or password. Please try again."
6. If valid, create session with JWT token and redirect to `/` (dashboard)

#### Session Management
1. On successful authentication, set JWT token in httpOnly cookie
2. Token expires after 30 days of inactivity
3. Middleware checks token validity on every protected route request
4. If token invalid or expired, redirect to `/auth/signin`
5. If token valid, attach user data to request context for use in components

#### Profile Viewing
1. Authenticated user clicks on profile link/avatar in navigation
2. Navigate to `/profile` or `/profile/[userId]`
3. Fetch user data from MongoDB (or use session data for own profile)
4. Display email, firstName, lastName, avatar initial, and creation date
5. View-only - no edit buttons or forms in MVP

### Data Models

#### User Model (Mongoose Schema)
```typescript
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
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
  timestamps: true // Adds createdAt and updatedAt automatically
});

// Index for faster email lookups
UserSchema.index({ email: 1 });

export default mongoose.models.User || mongoose.model('User', UserSchema);
```

### UI/UX Requirements

#### Authentication Pages (Sign In / Sign Up)
- Centered card layout on clean background
- Clear heading: "Sign In to FrontHub" or "Create Your FrontHub Account"
- Form fields with labels and placeholders:
  - Email: label "Email", placeholder "you@example.com"
  - Password: label "Password", placeholder "Enter your password"
  - First Name (signup only): label "First Name (optional)", placeholder "Your first name"
  - Last Name (signup only): label "Last Name (optional)", placeholder "Your last name"
- Password input with show/hide toggle (optional, nice-to-have)
- Primary action button: "Sign In" or "Sign Up"
- Link to alternate page: "Don't have an account? Sign up" or "Already have an account? Sign in"
- Inline validation errors below fields in red
- Loading state on submit button
- Use shadcn/ui Form, Input, and Button components

#### Profile Page
- Header with user's avatar initial in a circle (styled with Tailwind)
- Display fields:
  - Email (read-only, no input field)
  - First Name (if provided)
  - Last Name (if provided)
  - Member since: formatted creation date
- Simple list or card layout
- No edit buttons or forms (view-only)
- Consistent with overall application design system

#### Navigation Bar (for authenticated users)
- Include user avatar initial or name in top-right corner
- Clicking avatar opens dropdown or navigates to profile page
- Sign Out button in dropdown or profile page

### Technical Considerations

#### NextAuth.js Configuration
- Use credentials provider with custom authorize function
- Implement JWT strategy for session management (required for serverless deployment)
- Configure session maxAge to 30 days (2,592,000 seconds)
- Set secure cookie options: httpOnly, secure (in production), sameSite: 'lax'
- Define custom callbacks:
  - `jwt()`: Add user ID and role to token
  - `session()`: Attach user data to session object for client access

#### Middleware for Protected Routes
- Create Next.js middleware file (`middleware.ts`) in root directory
- Check for valid session on all routes except `/auth/*`
- Use NextAuth's `getToken()` helper to validate JWT
- Redirect unauthenticated users to `/auth/signin`
- Redirect authenticated users from `/auth/*` to `/`

#### Password Hashing
- Use bcrypt library with salt rounds of 10 (balance between security and performance)
- Hash passwords before saving to MongoDB (never store plaintext)
- Compare hashed passwords during sign in using `bcrypt.compare()`

#### Form Validation
- Client-side: React Hook Form with Zod schemas for instant feedback
- Server-side: Validate again in API routes to prevent bypassing
- Zod schemas:
  - Email: `z.string().email("Please enter a valid email address")`
  - Password: `z.string().min(8, "Password must be at least 8 characters long")`
  - First Name: `z.string().trim().optional()`
  - Last Name: `z.string().trim().optional()`

#### Database Considerations
- Use unique index on email field for fast lookups and preventing duplicates
- Handle duplicate email errors gracefully (catch MongoDB error code 11000)
- Use case-insensitive queries for email lookup during sign in

#### Security Best Practices
- Store JWT secret in environment variable (`NEXTAUTH_SECRET`)
- Never expose password hashes in API responses
- Use HTTPS in production (enforced by Heroku)
- Set `secure: true` for cookies in production environment
- Sanitize user inputs to prevent NoSQL injection

### Reusability Opportunities

Since this is a greenfield project:
- Establish authentication patterns that will be used throughout the application
- Create reusable form components (Input, Button, Form layout) for future features
- Define error handling patterns for API routes
- Set up middleware structure that can be extended for future authorization logic
- Create user context/hooks for accessing current user data across the application

### Scope Boundaries

#### In Scope (MVP)
- Email/password authentication with NextAuth.js credentials provider
- Sign Up flow for new user registration
- Sign In flow for existing users
- Password hashing with bcrypt
- JWT session management with 30-day duration
- Protected routes middleware (all routes except auth pages)
- User profile schema in MongoDB with email, password, firstName, lastName, avatar initial, role
- View-only profile page displaying email, firstName, lastName, avatar, and creation date
- Form validation with React Hook Form and Zod
- User-friendly error messages for common auth errors
- Automatic avatar initial generation from firstName and lastName, or email
- Case-insensitive email handling
- Redirect logic for authenticated/unauthenticated users

#### Out of Scope (Post-MVP)
- Password reset functionality (email-based recovery flow)
- Email verification (sending verification links, confirming email ownership)
- Social login providers (Google, GitHub, Microsoft)
- Two-factor authentication (2FA)
- Account deletion or deactivation
- Profile editing (change firstName, change lastName, update avatar, change password, change email)
- Role-based access control enforcement (admin vs. user permissions)
- Email domain restriction (e.g., only @ekino.com addresses)
- "Remember Me" checkbox (default 30-day session covers this use case)
- Password complexity requirements (uppercase, numbers, symbols)
- Account lockout after failed login attempts
- Audit logs for authentication events
- User profile image uploads (using text-based initials in MVP)

#### Future Enhancements Mentioned
- Feature #6: Profile editing with edit/delete functionality for user's content
- Feature #11: Admin analytics dashboard requiring role-based access control
- Post-MVP: Email verification flow for new signups
- Post-MVP: Password reset via email
- Post-MVP: Ability to change email address with verification
- Post-MVP: Avatar image upload replacing text-based initials
- Post-MVP: Domain-restricted email validation for company security

### Integration Points

#### With Future Features
- Content Submission System (Feature #2): Will reference `author` field from authenticated user
- Dashboard Landing Page (Feature #3): Will display personalized content for authenticated user
- User Profiles & Content Management (Feature #6): Will extend basic profile page with edit capabilities
- Engagement Features (Feature #7): Will track likes and comments by authenticated user ID
- Analytics & Insights (Feature #11): Will use `role` field to restrict admin dashboard access

#### With Existing Systems
- MongoDB Atlas: User data persisted in `users` collection
- Next.js App Router: Auth pages and API routes follow app directory structure
- Tailwind CSS: Auth UI styled consistently with application design system
- shadcn/ui: Leverages Button, Input, Form components for auth forms

### Testing Considerations

#### Critical Test Scenarios
- Sign up with valid email, password, firstName, and lastName creates user in database
- Sign up with existing email shows "Email already registered" error
- Sign up with invalid email format shows validation error
- Sign up with password less than 8 characters shows validation error
- Sign in with correct credentials creates session and redirects to dashboard
- Sign in with incorrect password shows "Incorrect email or password" error
- Sign in with non-existent email shows "Incorrect email or password" error
- Unauthenticated users redirected to `/auth/signin` when accessing protected routes
- Authenticated users redirected to `/` when accessing `/auth/*` pages
- Session persists across page reloads for 30 days
- Session expires after 30 days and redirects to sign in
- Avatar initial generated correctly from firstName and lastName (e.g., "John" + "Doe" -> "JD")
- Avatar initial generated from email if firstName and lastName not provided (e.g., "test@example.com" -> "TE")
- Profile page displays correct user information (email, firstName, lastName, avatar, creation date)

#### Test Implementation Notes
- Use Jest + React Testing Library for component tests
- Use MSW (Mock Service Worker) to mock NextAuth API calls
- Test form validation with invalid inputs
- Test protected route middleware with mocked sessions
- Test API routes for user creation and authentication logic

### Performance Considerations

#### Optimization Strategies
- Use MongoDB indexes on email field for fast user lookups during sign in
- Implement bcrypt with appropriate salt rounds (10) to balance security and speed
- Cache user session data in JWT to avoid database lookups on every request
- Use Next.js middleware for efficient route protection without additional API calls
- Leverage Next.js App Router for optimized page loads

#### Scalability Notes
- JWT-based sessions scale horizontally (no server-side session storage)
- MongoDB handles concurrent authentication requests efficiently
- NextAuth.js designed for serverless environments (compatible with Heroku dynos)
- Avatar initials generated at user creation time (no runtime computation)

## Success Criteria

This authentication feature will be considered complete when:

1. Users can successfully sign up with email, password, and optional firstName/lastName
2. Users can sign in with their registered credentials
3. All application routes except auth pages require authentication
4. Unauthenticated users are redirected to sign in page
5. Authenticated users are redirected away from auth pages to dashboard
6. Sessions persist for 30 days and automatically expire
7. Profile page displays user information correctly (view-only)
8. Password security follows best practices (bcrypt hashing, minimum length)
9. Form validation provides clear, helpful error messages
10. Email lookups are case-insensitive
11. Avatar initials are generated automatically from firstName and lastName, or email
12. All critical authentication flows pass Jest tests

## Next Steps for Specification

The spec-writer should use this requirements document to create a detailed technical specification that includes:

1. Detailed API route specifications (request/response schemas)
2. NextAuth.js configuration file structure
3. Middleware implementation details
4. Component hierarchy and prop interfaces
5. Zod validation schemas for all forms
6. MongoDB schema with Mongoose model definitions
7. Step-by-step implementation guide
8. Testing strategy with specific test cases

The specification should align with all standards documented in:
- `/agent-os/standards/backend/*` (API design, models, queries)
- `/agent-os/standards/frontend/*` (components, CSS, accessibility, responsive design)
- `/agent-os/standards/global/*` (coding style, commenting, conventions, error handling, tech stack, validation)
- `/agent-os/standards/testing/*` (test writing)
