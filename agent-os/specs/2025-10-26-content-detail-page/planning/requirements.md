# Spec Requirements: Content Detail Page

## Initial Description
Feature #4: Content Detail Page.

Feature description:
- Comprehensive detail view with full metadata display
- Embedded PPT/PDF viewer (using iframe or React libraries)
- Download button
- View counter
- Author information with link to their profile

## Requirements Discussion

### First Round Questions

**Q1:** For the embedded viewer, I assume we should convert PPTX files to PDF server-side and use a React-based PDF viewer (like `react-pdf`) rather than relying on iframe embeds which can be blocked by browsers. Is that correct?
**Answer:** Yes, convert PPTX to PDF server-side for viewing. Use `react-pdf` library for the viewer component (no iframes).

**Q2:** For the view counter, should it increment automatically when the page loads (via a server-side API call during page load), or should it only count after some engagement like scrolling or time spent?
**Answer:** Increment view count on page load via server-side API call.

**Q3:** For the download button, I'm thinking it should be visible only for presentations that were uploaded (not external links), and clicking it should increment a `downloadCount` field via an API endpoint before serving the file. Should we also track who downloaded it, or just the count?
**Answer:** Download button should be visible only for uploaded presentations (not external links). It should increment `downloadCount` via API endpoint and then serve the file. Just track the count, not who downloaded.

**Q4:** For metadata display, I assume we should show: title, description, author name/avatar, upload date, category/tags, file size, view count, like count, and download count. Is there anything else you'd like displayed?
**Answer:** Yes, show all those fields. Also display the engagement metrics prominently (view count, like count, download count).

**Q5:** For responsive design, should this follow the same mobile-first approach with sm/md/lg breakpoints we've been using, with the viewer taking full width on mobile and being in a two-column layout on desktop (viewer + metadata sidebar)?
**Answer:** Yes, follow the same responsive patterns. Mobile-first with sm/md/lg breakpoints. Full width viewer on mobile, two-column layout on desktop.

**Q6:** For the embedded viewer, should we show a loading spinner while the PDF is rendering, and display an error message with a download fallback if the viewer fails to load?
**Answer:** Yes, show a spinner while viewer loads. Display error message with download fallback if embedding fails.

**Q7:** Is there anything we should explicitly NOT build in this iteration? For example: commenting system, version history, content editing, social sharing buttons, etc.?
**Answer:** To be clarified in follow-up questions.

### Follow-up Questions

**Follow-up 1:** For the author information section with link to profile - should the author's name be clickable and navigate to `/profile/[authorId]`, or should we have a separate "View Profile" button?
**Answer:** Yes, the author's name should be a clickable link that navigates to their profile page (`/profile/[authorId]`).

**Follow-up 2:** You mentioned wanting to know what's explicitly out of scope. To help define boundaries, which of these should we exclude from this iteration: commenting/discussion features, social sharing buttons, related/recommended content suggestions, edit/delete functionality for content owners, rating system beyond likes?
**Answer:** The following features are out of scope:
- Commenting or discussion features
- Social sharing buttons
- Related/recommended content suggestions
- Edit/delete functionality for content owners
- Rating system beyond likes

**Follow-up 3:** Are there existing features or components in your codebase with similar patterns we should reference for consistency?
**Answer:** Reuse logic, patterns, code style and layout from existing components if they exist.

### Existing Code to Reference

**Similar Features Identified:**
User indicated to reuse existing component patterns, code style, and layout where applicable. The spec-writer should reference:
- Existing card components (ContentCard pattern)
- Existing profile linking patterns (AuthPrompt, other profile references)
- Existing responsive layout patterns from other detail pages
- Existing API call patterns for engagement metrics
- Existing loading and error state components

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
No visual files were found in the visuals folder during mandatory check.

## Requirements Summary

### Functional Requirements
- Display comprehensive content detail page for presentations
- Convert PPTX files to PDF server-side for viewing
- Embed PDF viewer using `react-pdf` library
- Increment view count automatically on page load via server-side API call
- Display download button only for uploaded presentations (not external links)
- Download button increments `downloadCount` via API endpoint before serving file
- Track download count only (not individual downloaders)
- Display full metadata including:
  - Title
  - Description
  - Author name and avatar (clickable link to `/profile/[authorId]`)
  - Upload date
  - Category/tags
  - File size
  - Engagement metrics: view count, like count, download count (displayed prominently)
- Show loading spinner while PDF viewer loads
- Display error message with download fallback if viewer fails to load
- Support responsive design with mobile-first approach

### Reusability Opportunities
- Existing ContentCard component patterns for layout structure
- Existing profile linking patterns from AuthPrompt and other components
- Existing responsive design patterns (sm/md/lg breakpoints)
- Existing API call patterns for engagement metrics
- Existing loading state and error handling components
- Existing component styling and code conventions

### Scope Boundaries
**In Scope:**
- Content detail page display
- PDF/PPTX viewer functionality
- Download functionality with tracking
- View count tracking
- Author profile linking
- Full metadata display
- Engagement metrics display (views, likes, downloads)
- Responsive layout
- Loading and error states

**Out of Scope:**
- Commenting or discussion features
- Social sharing buttons
- Related/recommended content suggestions
- Edit/delete functionality for content owners
- Rating system beyond likes
- Tracking individual users who downloaded content
- Version history
- Content editing capabilities

### Technical Considerations
- Use `react-pdf` library for PDF viewing (no iframes)
- Server-side PPTX to PDF conversion required
- Server-side API call for view count increment on page load
- API endpoint needed for download count increment
- Follow mobile-first responsive design with sm/md/lg breakpoints
- Two-column layout on desktop: viewer + metadata sidebar
- Full-width viewer on mobile
- Integrate with existing profile routing (`/profile/[authorId]`)
- Follow existing component patterns and code style for consistency
- Implement loading spinners for async operations
- Implement error handling with fallback options
