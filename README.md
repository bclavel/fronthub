# FrontHub

A modern, full-stack knowledge-sharing platform built with Next.js 15 that allows teams to upload, share, and discover presentations, PDFs, and educational content. Think SlideShare or Speaker Deck for your organization.

![Next.js](https://img.shields.io/badge/Next.js-15.0.0-black)
![React](https://img.shields.io/badge/React-18.3.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5.0-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-green)
![License](https://img.shields.io/badge/license-MIT-green)

## Features

### Content Management
- **Multiple Content Types**: Upload presentations (PPT/PPTX), PDFs, or share external links
- **Automatic Conversion**: PPTX files are automatically converted to PDF for web viewing
- **Thumbnail Generation**: Automatic thumbnail creation for all content types
- **Full CRUD Operations**: Create, read, update, and delete content with proper authorization
- **Rich Metadata**: Add titles, descriptions, and tags to make content discoverable

### Discovery & Search
- **Advanced Search**: Full-text search across titles, descriptions, and tags
- **Smart Filtering**: Filter by content type, tags, author, and date range
- **Multiple Sort Options**: Sort by date, views, or likes
- **Tag System**: Organize content with tags and autocomplete suggestions
- **Related Content**: Algorithm-based content recommendations

### Social Features
- **Likes**: Like and unlike content to show appreciation
- **Comments**: Threaded commenting system with real-time updates
- **User Profiles**: View author profiles and their published content
- **View Tracking**: Unique view counting for content analytics

### Analytics & Insights
- **Page View Tracking**: Automatic analytics tracking across the platform
- **Content Metrics**: Track views, likes, downloads, and comments
- **Admin Dashboard**: Comprehensive analytics dashboard with charts (Recharts)
- **Session Tracking**: User session identification and behavior analysis

### User Experience
- **Dark/Light Mode**: Theme switching with system preference detection
- **Responsive Design**: Mobile-first approach for all devices
- **In-Browser Preview**: View PDFs directly in the browser
- **Loading States**: Smooth loading experiences with skeletons and spinners
- **Empty States**: Helpful prompts when no content is available

### Security & Performance
- **Authentication**: Secure JWT-based authentication with NextAuth.js
- **Rate Limiting**: API endpoint protection against abuse
- **Security Headers**: CSP, HSTS, X-Frame-Options, and more
- **Input Validation**: Zod schemas for all user inputs
- **Optimized Queries**: MongoDB indexes for fast data retrieval
- **Server-Side Rendering**: Fast initial page loads with Next.js SSR

## Tech Stack

### Core
- **[Next.js 15](https://nextjs.org/)** - React framework with App Router
- **[React 18](https://react.dev/)** - UI library
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety

### Backend & Database
- **[MongoDB](https://www.mongodb.com/)** - NoSQL database
- **[Mongoose](https://mongoosejs.com/)** - ODM for MongoDB
- **[NextAuth.js](https://next-auth.js.org/)** - Authentication solution

### UI & Styling
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS framework
- **[shadcn/ui](https://ui.shadcn.com/)** - High-quality React components
- **[Radix UI](https://www.radix-ui.com/)** - Accessible component primitives
- **[Lucide React](https://lucide.dev/)** - Icon library
- **[next-themes](https://github.com/pacocoursey/next-themes)** - Theme management

### Forms & Validation
- **[React Hook Form](https://react-hook-form.com/)** - Form state management
- **[Zod](https://zod.dev/)** - Schema validation

### File Processing
- **[Sharp](https://sharp.pixelplumbing.com/)** - Image processing
- **[PDF.js](https://mozilla.github.io/pdf.js/)** - PDF rendering
- **[libreoffice-convert](https://www.npmjs.com/package/libreoffice-convert)** - PowerPoint to PDF conversion

### Analytics & Visualization
- **[Recharts](https://recharts.org/)** - Charts and data visualization

### Development Tools
- **[pnpm](https://pnpm.io/)** - Fast package manager
- **[Jest](https://jestjs.io/)** - Testing framework
- **[Testing Library](https://testing-library.com/)** - Component testing
- **[MSW](https://mswjs.io/)** - API mocking
- **[ESLint](https://eslint.org/)** - Code linting
- **[Prettier](https://prettier.io/)** - Code formatting

## Getting Started

### Prerequisites

- **Node.js** 18.17 or later
- **pnpm** 8.0 or later
- **MongoDB** 4.4 or later (local or cloud instance)
- **LibreOffice** (for PPTX to PDF conversion)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd front-knowledge
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:
   ```env
   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/fronthub

   # NextAuth.js
   NEXTAUTH_SECRET=your-secret-key-here
   NEXTAUTH_URL=http://localhost:3000

   # Environment
   NODE_ENV=development
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

5. **Run the development server**
   ```bash
   pnpm dev
   ```

6. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

### First Steps

1. **Create an account** - Sign up at `/auth/signup`
2. **Upload content** - Submit your first presentation or PDF at `/submit`
3. **Explore** - Browse content at `/explore`
4. **Customize** - Toggle dark/light mode in the navigation menu

## Project Structure

```
front-knowledge/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── content/           # Content pages
│   │   ├── explore/           # Browse & search
│   │   ├── submit/            # Content submission
│   │   ├── profile/           # User profiles
│   │   └── admin/             # Admin dashboard
│   ├── components/            # React components
│   │   ├── ui/               # shadcn/ui components
│   │   └── [features]/       # Feature components
│   ├── lib/                   # Core utilities
│   │   ├── auth/             # Authentication logic
│   │   ├── db/               # Database connection
│   │   ├── models/           # Mongoose schemas
│   │   ├── validations/      # Zod schemas
│   │   └── utils/            # Helper functions
│   ├── types/                 # TypeScript types
│   ├── hooks/                 # Custom React hooks
│   └── middleware.ts          # Next.js middleware
├── public/                    # Static assets
│   └── uploads/              # User uploads
├── __tests__/                 # Test files
└── [config files]            # Configuration files
```

## Available Scripts

```bash
# Development
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server

# Testing
pnpm test         # Run all tests
pnpm test:watch   # Run tests in watch mode

# Code Quality
pnpm lint         # Run ESLint
pnpm format       # Format code with Prettier

# Database
pnpm db:seed      # Seed database (if script exists)
```

## API Routes

### Content
- `POST /api/content/submit` - Upload new content
- `GET /api/content/explore` - List and search content
- `GET /api/content/[id]` - Get content details
- `PUT /api/content/[id]` - Update content
- `DELETE /api/content/[id]` - Delete content
- `POST /api/content/[id]/like` - Toggle like
- `POST /api/content/[id]/view` - Track view
- `GET /api/content/[id]/download` - Download file
- `GET /api/content/[id]/related` - Get related content
- `GET /api/content/tags` - Get all tags
- `GET /api/content/authors` - Get all authors

### Comments
- `GET /api/content/[id]/comments` - Get comments for content
- `POST /api/content/[id]/comments` - Add comment
- `DELETE /api/comments/[commentId]` - Delete comment

### Analytics
- `POST /api/analytics/track` - Track analytics event
- `GET /api/admin/analytics` - Get analytics data (admin only)

### Authentication
- `POST /api/auth/signin` - Sign in
- `POST /api/auth/signup` - Sign up
- `GET /api/auth/session` - Get session

## Database Models

### User
```typescript
{
  email: string
  password: string (hashed)
  firstName: string
  lastName: string
  avatar: string
  role: 'user' | 'admin'
  lastLoginAt: Date
}
```

### Content
```typescript
{
  title: string
  description: string
  type: 'presentation' | 'pdf' | 'link'
  tags: string[]
  author: ObjectId (ref: User)
  fileUrl?: string
  externalUrl?: string
  thumbnailUrl?: string
  viewCount: number
  likeCount: number
  downloadCount: number
  viewedBy: ObjectId[]
  likedBy: ObjectId[]
}
```

### Comment
```typescript
{
  contentId: ObjectId (ref: Content)
  author: ObjectId (ref: User)
  text: string
  parentId?: ObjectId (ref: Comment)
}
```

### AnalyticsEvent
```typescript
{
  eventType: 'pageView' | 'click' | 'formSubmit' | 'navigation'
  userId?: ObjectId
  sessionId: string
  contentId?: ObjectId
  pathname: string
  metadata: object
}
```

## Testing

The project includes comprehensive test coverage:

- **408 test files** across components, API routes, and utilities
- **Jest** for unit and integration tests
- **React Testing Library** for component tests
- **MongoDB Memory Server** for database testing
- **MSW** for API mocking

Run tests:
```bash
pnpm test                 # Run all tests
pnpm test:coverage        # Generate coverage report
pnpm test -- ContentCard  # Run specific test
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy

See [VERCEL_DEPLOYMENT_GUIDE.md](./VERCEL_DEPLOYMENT_GUIDE.md) for detailed instructions.

### Environment Variables for Production

```env
MONGODB_URI=your-production-mongodb-uri
NEXTAUTH_SECRET=your-production-secret
NEXTAUTH_URL=https://your-domain.com
NODE_ENV=production
```

## Documentation

- [Database Layer Documentation](./docs/DATABASE_LAYER_README.md)
- [Folder Structure Analysis](./docs/FOLDER_STRUCTURE_ANALYSIS.md)
- [Next.js 15 Migration Guide](./docs/MIGRATION-NEXTJS15.md)
- [Next.js 16 Migration Analysis](./docs/MIGRATION-NEXTJS16-ANALYSIS.md)
- [Vercel Deployment Guide](./docs/VERCEL_DEPLOYMENT_GUIDE.md)
- [src/ Directory Migration](./docs/SRC_MIGRATION.md)
- [Folder Structure Changes](./docs/FOLDER_STRUCTURE_CHANGES.md)

For a complete documentation index, see [docs/README.md](./docs/README.md)

## Design System

FrontHub features a custom design system inspired by Ekino:

- **Primary Accent**: Yellow (#FFD900)
- **Shadow Variants**: Natural, Deep, Sharp, Crisp
- **Button Style**: Pill-shaped with rounded corners
- **Responsive**: Mobile-first approach
- **Dark Mode**: Full dark theme support

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Design inspired by [Ekino](https://www.ekino.com/)

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation in the `/docs` folder
- Review the migration guides for common problems

---

Built with ❤️ using Next.js 15 and TypeScript
