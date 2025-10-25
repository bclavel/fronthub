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
- **Asset Storage:** Heroku static file serving or cloud storage
- **CDN:** CloudFront (optional)
- **Asset Access:** Public or private with authentication

## Authentication
- **Authentication:** NextAuth.js (Auth.js)

## Testing & Quality
- **Test Framework:** Jest + React Testing Library
- **API Mocking:** MSW (Mock Service Worker)
- **Linting/Formatting:** ESLint + Prettier

## Deployment & Infrastructure
- **Application Hosting:** Heroku
- **Hosting Region:** Primary region based on user base
- **CI/CD Platform:** GitHub Actions
- **CI/CD Trigger:** Push to main/staging branches
- **Tests:** Run before deployment
- **Production Environment:** main branch
- **Staging Environment:** staging branch

