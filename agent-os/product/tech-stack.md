# Tech Stack

## Framework & Runtime
- **Application Framework:** Next.js with App Router
- **Language/Runtime:** TypeScript
- **Package Manager:** pnpm
- **Node Version:** 22 LTS

## Frontend
- **JavaScript Framework:** React
- **CSS Framework:** Tailwind CSS (latest)
- **UI Components:** shadcn/ui
- **Icons:** Lucide React
- **Form Handling:** React Hook Form
- **Schema Validation:** Zod

## Database & Storage
- **Primary Database:** MongoDB
- **Database ODM:** Mongoose
- **Database Hosting:** MongoDB Atlas or Heroku MongoDB addon
- **Database Backups:** Daily automated
- **Asset Storage:** Heroku static file serving or cloud storage (AWS S3 or similar for production)
- **CDN:** CloudFront (optional, for optimized asset delivery)
- **Asset Access:** Private with authentication (content restricted to authenticated users)

## Authentication
- **Authentication:** NextAuth.js (Auth.js)
- **Auth Provider:** Email/password credentials
- **Session Management:** JWT tokens with secure httpOnly cookies
- **Role Management:** User roles stored in MongoDB user schema

## Testing & Quality
- **Test Framework:** Jest + React Testing Library
- **API Mocking:** MSW (Mock Service Worker)
- **Linting/Formatting:** ESLint + Prettier
- **Test Coverage:** Critical paths (authentication, content submission, search, file upload)

## Deployment & Infrastructure
- **Application Hosting:** Heroku
- **Hosting Region:** Primary region based on user base (Europe for Ekino team)
- **CI/CD Platform:** GitHub Actions
- **CI/CD Trigger:** Push to main/staging branches
- **Tests:** Run before deployment
- **Production Environment:** main branch
- **Staging Environment:** staging branch

## FrontHub-Specific Technologies

### Document Viewing & Embedding
- **PDF Viewer:** React-PDF or browser native embed with fallback
- **PowerPoint Viewer:**
  - Option 1: Microsoft Office Online iframe embed (requires Office 365 integration)
  - Option 2: Convert PPTX to PDF server-side using libraries like `pdf-lib` or `officegen`
  - Option 3: Google Docs Viewer iframe (public fallback)
- **Embedded Viewer Fallback:** Download button always available if embedding fails

### File Upload & Processing
- **File Upload Library:**
  - `react-dropzone` for drag-and-drop UI
  - Next.js API routes for server-side file handling
- **File Type Validation:** Zod schemas to restrict uploads to PPT, PPTX, PDF only
- **File Size Limits:**
  - Maximum 50MB per file
  - Validation on both client and server
- **File Storage Strategy:**
  - Development: Local filesystem in `/public/uploads` or Heroku ephemeral storage
  - Production: AWS S3, Cloudinary, or similar cloud storage with signed URLs
- **File Naming:** UUID-based filenames to prevent collisions and ensure security

### Search & Discovery
- **Search Implementation:**
  - MongoDB text indexes on `title`, `description`, and `tags` fields
  - Full-text search using `$text` and `$search` operators
  - Optional: Algolia or Meilisearch for advanced search if needed in future
- **Tag System:**
  - Array of strings stored in content document
  - Tag autocomplete using aggregation pipeline for existing tags
  - Case-insensitive tag matching
- **Filtering & Sorting:**
  - MongoDB aggregation pipelines for complex queries
  - Indexed fields for performant sorting (date, view count, like count)

### Analytics & Tracking
- **View Tracking:**
  - Server-side counter increment on content detail page load
  - Unique view detection using session cookies or user ID
  - MongoDB atomic operations for concurrent updates
- **Engagement Metrics:**
  - Like count: Array of user IDs in content document
  - Comment count: Aggregated from comments collection
  - Download count: Tracked via download endpoint
- **Analytics Dashboard:**
  - MongoDB aggregation queries for reporting
  - Data visualization using Chart.js or Recharts (optional for future enhancement)

### Email Authentication Configuration
- **Credentials Provider:**
  - Email/password authentication using NextAuth credentials provider
  - Password hashing with bcrypt for security
  - Custom login form with validation
- **Session Persistence:**
  - JWT strategy for serverless compatibility
  - User profile stored in MongoDB
  - Session token includes user ID and role
- **Password Security:**
  - Minimum 8 characters required
  - Passwords hashed before storage
  - Secure password reset flow (optional for future)

## Data Models (MongoDB Schemas)

### User Schema
```typescript
{
  _id: ObjectId,
  email: string (unique, required),
  password: string (hashed, required),
  name: string,
  avatar: string (URL),
  role: 'user' | 'admin',
  createdAt: Date,
  updatedAt: Date
}
```

### Content Schema
```typescript
{
  _id: ObjectId,
  title: string (required, indexed),
  description: string (required, text indexed),
  type: 'presentation' | 'pdf' | 'link',
  tags: string[] (indexed),
  date: Date (content creation date),
  submittedAt: Date,
  author: ObjectId (ref: User),
  fileUrl: string (for uploaded files),
  externalUrl: string (for linked content),
  fileName: string,
  fileSize: number,
  viewCount: number (default: 0),
  likeCount: number (default: 0),
  likedBy: ObjectId[] (refs: User),
  downloadCount: number (default: 0)
}
```

### Comment Schema
```typescript
{
  _id: ObjectId,
  contentId: ObjectId (ref: Content),
  author: ObjectId (ref: User),
  text: string (required),
  parentId: ObjectId (ref: Comment, for threading),
  createdAt: Date,
  updatedAt: Date
}
```

## Environment Variables

```bash
# Database
MONGODB_URI=mongodb+srv://...

# NextAuth
NEXTAUTH_URL=https://fronthub.example.com
NEXTAUTH_SECRET=random-secret-key

# File Storage (if using AWS S3)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=fronthub-assets
AWS_REGION=eu-west-1

# Optional
CDN_URL=https://cdn.example.com (if using CloudFront)
MAX_FILE_SIZE=52428800 (50MB in bytes)
```

## Architecture Decisions

### Why Next.js App Router?
- Server Components reduce client bundle size for content-heavy pages
- Built-in API routes simplify backend without separate server
- File-based routing speeds up development
- Great SEO for public-facing landing page (if needed in future)

### Why MongoDB?
- Flexible schema ideal for varying content metadata
- Excellent support for full-text search and tag-based queries
- Aggregation pipeline powerful for analytics and related content
- Mongoose ODM provides validation and relationship management

### Why NextAuth.js?
- Native Next.js integration with minimal configuration
- Flexible credentials provider for email/password authentication
- Session management works seamlessly with API routes
- Active maintenance and strong community support

### Why Heroku for Hosting?
- Simple deployment with Git push workflow
- Built-in CI/CD integration with GitHub
- Easy environment variable management
- Scales easily if FrontHub expands beyond Ekino
- MongoDB Atlas integration available via addons

### File Storage Strategy
- **Development:** Local filesystem or Heroku ephemeral storage for rapid iteration
- **Production:** Cloud storage (S3 or similar) for durability and performance
- **Rationale:** Heroku's ephemeral filesystem resets on dyno restart, making it unsuitable for permanent file storage in production

### Content Type Restrictions
- **Supported:** PPT, PPTX, PDF, external links only
- **Rationale:** Focuses scope on high-value presentation and documentation formats; prevents security issues from arbitrary file uploads; keeps storage costs predictable
