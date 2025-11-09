# Vercel Deployment Guide

This guide provides step-by-step instructions for deploying the FrontHub application to Vercel with automatic deployments from GitHub.

## Prerequisites

- GitHub repository with the FrontHub application code
- Vercel account (sign up at https://vercel.com)
- MongoDB Atlas production cluster (or production database)
- Access to generate secure secrets

## Step 1: Create/Verify Vercel Account

1. Go to https://vercel.com
2. Sign up or log in with your GitHub account
3. Verify your email address if prompted

## Step 2: Connect GitHub Repository to Vercel

1. From your Vercel dashboard, click "Add New..." → "Project"
2. Select "Import Git Repository"
3. Authorize Vercel to access your GitHub repositories if prompted
4. Find and select your `front-knowledge` repository
5. Click "Import"

## Step 3: Configure Build Settings

Vercel will auto-detect Next.js and configure build settings automatically:

- **Framework Preset:** Next.js (auto-detected)
- **Root Directory:** `./` (leave as default)
- **Build Command:** `pnpm build` (auto-detected)
- **Output Directory:** `.next` (auto-detected)
- **Install Command:** `pnpm install` (auto-detected)

**No changes needed** - Vercel handles Next.js projects out of the box.

## Step 4: Configure Environment Variables

CRITICAL: Add these environment variables in Vercel dashboard before deploying.

### Navigate to Environment Variables

1. In your Vercel project settings, click "Settings" tab
2. Click "Environment Variables" in the left sidebar

### Add Required Variables

#### 1. MONGODB_URI

**Purpose:** Connection string for production MongoDB database

**Value Format:**
```
mongodb+srv://username:password@cluster.mongodb.net/dbname?retryWrites=true&w=majority
```

**How to get this:**
- Log in to MongoDB Atlas (https://cloud.mongodb.com)
- Select your production cluster
- Click "Connect" → "Connect your application"
- Copy the connection string
- Replace `<username>`, `<password>`, and `<dbname>` with your actual values

**Scope:**
- ✅ Production
- ✅ Preview (recommended - you can use the same or a separate preview database)
- ❌ Development (use local environment)

#### 2. NEXTAUTH_URL

**Purpose:** Full production URL for authentication callbacks

**Value Format:**
```
https://your-app-name.vercel.app
```
or your custom domain:
```
https://yourdomain.com
```

**How to get this:**
- After first deployment, Vercel will provide a deployment URL
- Use that URL, OR
- If you have a custom domain, use your custom domain URL

**Scope:**
- ✅ Production only
- ❌ Preview (Vercel auto-populates preview URLs)
- ❌ Development (use local environment)

#### 3. NEXTAUTH_SECRET

**Purpose:** Secret key for encrypting session tokens

**Value Format:**
```
<random-base64-string-at-least-32-characters>
```

**How to generate:**

**Option 1 - Using OpenSSL (recommended):**
```bash
openssl rand -base64 32
```

**Option 2 - Using Node.js:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Option 3 - Using online generator:**
- Visit: https://generate-secret.vercel.app/32
- Copy the generated secret

**Scope:**
- ✅ Production
- ✅ Preview (can use the same value)
- ❌ Development (use local environment)

**IMPORTANT:** Keep this secret secure. Never commit it to Git or share it publicly.

### Adding Variables in Vercel Dashboard

For each variable:

1. Click "Add" button
2. Enter the variable name (e.g., `MONGODB_URI`)
3. Enter the variable value (paste your connection string/URL/secret)
4. Select the environments:
   - For `MONGODB_URI`: check "Production" and "Preview"
   - For `NEXTAUTH_URL`: check "Production" only
   - For `NEXTAUTH_SECRET`: check "Production" and "Preview"
5. Click "Save"

Repeat for all three variables.

## Step 5: Configure Automatic Deployments

1. In Vercel project settings, go to "Git" tab
2. Ensure these settings:
   - **Production Branch:** `main`
   - **Deploy Hooks:** None needed (automatic on push)
   - **Ignored Build Step:** Leave default (build on every push)

3. Verify automatic deployment settings:
   - ✅ Deploy on push to `main` branch
   - ✅ Preview deployments for other branches
   - ✅ Deploy on every commit

## Step 6: Trigger Initial Deployment

**Option 1 - Deploy Existing Code:**
1. If you have existing code on `main` branch
2. Go to "Deployments" tab in Vercel
3. Click "Redeploy" on the latest deployment
4. OR push a new commit to `main` branch

**Option 2 - Deploy Fresh Code:**
1. Push your code to `main` branch on GitHub:
   ```bash
   git push origin main
   ```
2. Vercel will automatically detect the push and start building
3. Monitor the deployment in Vercel dashboard

## Step 7: Monitor Deployment

1. Go to "Deployments" tab in Vercel dashboard
2. Watch the build progress in real-time
3. Check for any build errors in the logs
4. Wait for "Ready" status (typically 2-5 minutes)

**Common Build Issues:**

- **Linting errors:** Fix ESLint errors in your code before deploying
- **Type errors:** Fix TypeScript errors shown in build logs
- **Dependency errors:** Ensure all dependencies are in `package.json`
- **Environment variable errors:** Verify all required env vars are set correctly

## Step 8: Verify Production Environment

Once deployment completes:

### 1. Test Homepage
- Visit your production URL (e.g., `https://your-app.vercel.app`)
- Verify homepage loads without errors
- Check for any console errors in browser DevTools

### 2. Test Authentication Flow
- Click "Sign Up" and create a new account
- Verify you receive no errors
- Check that you're redirected after successful sign up
- Sign out and sign back in
- Verify session persists across page refreshes

### 3. Test Content Submission
- Navigate to submission form
- Try submitting a file (PDF or PPT)
- Try submitting an external link
- Verify content appears in explore page
- Check file uploads are accessible

### 4. Test Search Functionality
- Go to explore page
- Enter search terms
- Test filters (tags, content type, date range)
- Test sorting options
- Verify results load correctly

### 5. Verify Database Connection
- Check Vercel deployment logs for database connection errors
- In MongoDB Atlas, verify new users/content are being created
- Check MongoDB Atlas "Metrics" tab for active connections

### 6. Check Application Logs
- In Vercel dashboard, go to "Logs" tab
- Look for any error messages
- Verify no authentication errors
- Verify no database connection errors

## Step 9: Enable Preview Deployments (Optional)

Preview deployments allow you to test changes before merging to `main`:

1. Create a new branch: `git checkout -b feature/my-feature`
2. Make changes and commit
3. Push branch to GitHub: `git push origin feature/my-feature`
4. Vercel automatically creates a preview deployment
5. Test preview URL before merging to `main`
6. Once verified, merge to `main` for production deployment

Preview deployments have their own URL: `https://your-app-git-branch-name.vercel.app`

## Step 10: Set Up Custom Domain (Optional)

To use your own domain instead of `.vercel.app`:

1. In Vercel project settings, go to "Domains" tab
2. Click "Add Domain"
3. Enter your domain name (e.g., `fronthub.com`)
4. Follow Vercel's instructions to:
   - Add DNS records to your domain provider
   - Verify domain ownership
   - Wait for DNS propagation (can take 24-48 hours)
5. Update `NEXTAUTH_URL` environment variable to your custom domain
6. Redeploy to apply changes

## Troubleshooting

### Deployment Fails

**Check build logs:**
1. Go to "Deployments" tab
2. Click on the failed deployment
3. Review "Build Logs" for error messages
4. Fix errors locally and push again

**Common issues:**
- Linting errors: Run `pnpm lint` locally and fix
- Type errors: Run `npx tsc --noEmit` locally and fix
- Missing dependencies: Ensure `package.json` is up to date

### Authentication Not Working

**Check environment variables:**
1. Verify `NEXTAUTH_URL` matches your deployment URL exactly
2. Verify `NEXTAUTH_SECRET` is set and not empty
3. Check for typos in environment variable names
4. Redeploy after changing environment variables

**Check Vercel logs:**
1. Go to "Logs" tab in Vercel
2. Look for "Authentication error" or "Session error" messages
3. Verify MongoDB connection is successful

### Database Connection Errors

**Check MongoDB Atlas:**
1. Verify cluster is running and accessible
2. Check Network Access settings - add `0.0.0.0/0` to allowlist (allows all IPs)
3. Verify database user has read/write permissions
4. Check connection string format is correct

**Check Vercel logs:**
1. Look for "MongoServerError" or "Connection failed" messages
2. Verify `MONGODB_URI` environment variable is set correctly
3. Test connection string locally to ensure it's valid

### File Uploads Not Working

**Check Vercel file size limits:**
- Free tier: 4.5 MB file limit for serverless functions
- Pro tier: 50 MB file limit
- Consider using external storage (S3, Cloudinary) for large files

**Check file upload logs:**
1. Go to "Functions" tab in Vercel
2. Check logs for file upload API route
3. Look for timeout or size limit errors

## Security Best Practices

1. **Never commit secrets to Git:**
   - Keep `.env.local` in `.gitignore`
   - Store all secrets in Vercel environment variables only

2. **Use strong NEXTAUTH_SECRET:**
   - Minimum 32 characters
   - Generated randomly
   - Different for each environment

3. **Restrict MongoDB access:**
   - Use strong database passwords
   - Whitelist only necessary IP addresses
   - Enable database authentication

4. **Monitor deployment logs:**
   - Regularly check for errors
   - Set up alerts for critical issues
   - Review security logs for suspicious activity

## GitHub Actions Integration

The CI/CD pipeline runs automatically on every push to `main`:

1. **GitHub Actions runs first:**
   - Lints code
   - Type-checks code
   - Runs tests with coverage
   - Builds application

2. **Vercel deploys after:**
   - Waits for GitHub Actions to complete
   - Builds application again (in Vercel environment)
   - Deploys to production

**Note:** GitHub Actions and Vercel build independently. If GitHub Actions fails, Vercel will still attempt to deploy. Monitor both for complete CI/CD coverage.

## Deployment Flow Summary

```
Developer pushes to main branch
         ↓
GitHub Actions runs CI pipeline
  - Lint ✓
  - Type-check ✓
  - Test ✓
  - Build ✓
         ↓
Vercel detects push to main
         ↓
Vercel builds Next.js app
  - Installs dependencies
  - Runs build command
  - Optimizes for production
         ↓
Vercel deploys to production
         ↓
Production URL is live
```

## Next Steps

After successful deployment:

1. Set up monitoring and error tracking (consider Sentry)
2. Configure custom domain (if desired)
3. Set up analytics (if desired)
4. Monitor performance with Vercel Analytics
5. Set up deployment notifications (Slack, email)

## Support Resources

- **Vercel Documentation:** https://vercel.com/docs
- **Next.js Deployment:** https://nextjs.org/docs/deployment
- **MongoDB Atlas:** https://docs.atlas.mongodb.com
- **NextAuth.js:** https://next-auth.js.org/deployment

---

**Last Updated:** 2025-11-09
**Deployment Status:** Ready for production
