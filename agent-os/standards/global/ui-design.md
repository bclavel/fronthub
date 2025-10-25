# UI Design Standards

## Context

This document establishes UI/UX standards for Agent OS projects, with specific focus on creating accessible, intuitive, and consistent user interfaces that align with the project's mission of knowledge sharing and discoverability.

## Design Philosophy

### Core Principles

**Clarity Over Cleverness**
- Prioritize intuitive navigation and obvious interaction patterns
- Use familiar UI patterns that users already understand
- Avoid unnecessary animations or complex interactions that obscure functionality

**Accessibility First**
- Design for all users, including those using assistive technologies
- Follow WCAG 2.1 AA standards as minimum requirement
- Test with keyboard navigation and screen readers

**Progressive Disclosure**
- Show essential information upfront, hide complexity until needed
- Use clear visual hierarchy to guide users through content
- Implement "load more" patterns instead of overwhelming users with data

**Performance Matters**
- Optimize images and assets for fast loading
- Use skeleton loaders for async content
- Implement lazy loading for images and heavy components
- Prioritize Core Web Vitals (LCP, FID, CLS)

## UX Best Practices

### Navigation & Information Architecture

**Clear Navigation Hierarchy**
- Primary navigation should be immediately visible and consistent across pages
- Use breadcrumbs for deep content hierarchies
- Maximum 3 clicks to reach any content from homepage

**Search-First Design**
- Make search prominently visible on every page
- Provide instant feedback while typing (debounced search)
- Show search filters and sorting options clearly
- Display "no results" states with helpful suggestions

**Meaningful Feedback**
- Always acknowledge user actions (submit, delete, like, etc.)
- Show loading states for async operations
- Display clear error messages with actionable solutions
- Use toast notifications for non-critical updates

### Content Layout

**Visual Hierarchy**
- Use typography scale to establish content importance
- Leverage white space to reduce cognitive load
- Group related content visually
- Use consistent spacing system (8px base grid recommended)

**Responsive Design**
- Mobile-first approach for all layouts
- Test on common breakpoints: 375px (mobile), 768px (tablet), 1440px (desktop)
- Ensure touch targets are minimum 44x44px on mobile
- Optimize grid layouts for each screen size

**Content Readability**
- Line length: 50-75 characters for optimal reading
- Line height: 1.5-1.75 for body text
- Sufficient color contrast (minimum 4.5:1 for normal text)
- Use system fonts or fast-loading web fonts

### Forms & Data Input

**User-Friendly Forms**
- Label every input clearly above the field
- Show validation errors inline, next to the relevant field
- Use placeholder text for examples, not labels
- Group related fields logically
- Provide helpful error messages, not technical jargon

**Progressive Enhancement**
- Start with working HTML forms
- Enhance with client-side validation using React Hook Form + Zod
- Disable submit button while processing
- Preserve form data if submission fails

## shadcn/ui Component Library

### Why shadcn/ui?

shadcn/ui is our chosen component library because it:
- Provides high-quality, accessible components out of the box
- Uses Radix UI primitives for robust functionality
- Integrates seamlessly with Tailwind CSS
- Allows full customization (components are copied to your project)
- Follows modern React patterns and TypeScript best practices

### Component Usage Guidelines

**Copy, Don't Import**
- shadcn/ui components live in your `components/ui/` directory
- Customize components directly when needed
- Maintain consistency: if you modify a component, apply changes project-wide

**Composition Over Configuration**
- Build complex UIs by composing simple shadcn/ui primitives
- Example: Combine `Card`, `Button`, and `Badge` for content cards
- Keep component props simple and predictable

**Accessibility Built-In**
- Use shadcn/ui components as-is to inherit accessibility features
- Always test keyboard navigation after customization
- Leverage ARIA attributes provided by Radix UI primitives

**Recommended Component Patterns**

```typescript
// ✅ Good: Compose simple components
<Card>
  <CardHeader>
    <CardTitle>{title}</CardTitle>
    <CardDescription>{description}</CardDescription>
  </CardHeader>
  <CardContent>
    {content}
  </CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>

// ❌ Avoid: Over-abstracting with too many props
<ContentCard
  title={title}
  description={description}
  content={content}
  actionLabel="Action"
  onAction={handleAction}
  variant="outlined"
  // ... 10+ more props
/>
```

### Common Components

**Buttons**
- Use `variant` prop for visual hierarchy: `default`, `secondary`, `outline`, `ghost`, `destructive`
- Include loading states with spinner for async actions
- Disable buttons while processing to prevent double-submission

**Dialogs & Modals**
- Use `Dialog` for confirmations and complex forms
- Use `AlertDialog` for destructive actions (delete confirmation)
- Always provide clear "cancel" and "confirm" actions
- Trap focus within modal while open

**Forms**
- Use `Form` component with React Hook Form integration
- Leverage `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage` for consistent layout
- Display validation errors from Zod schemas automatically

**Data Display**
- Use `Table` for tabular data with proper semantic HTML
- Use `Card` for content previews and grouped information
- Use `Badge` for tags, status indicators, and metadata
- Use `Avatar` for user profiles with fallback initials

**Feedback**
- Use `Toast` for temporary notifications (success, error, info)
- Use `Alert` for persistent contextual messages
- Use `Skeleton` for loading states
- Use `Progress` for long-running operations

## Design System Aligned with FrontHub Mission

### Color Strategy

**Purpose-Driven Color Palette**
- **Primary Color**: Use for key actions (submit, save, like) to guide users toward contributing and engaging
- **Secondary Color**: Use for exploration features (filters, tags, search) to emphasize discoverability
- **Neutral Colors**: Use for content backgrounds and text to keep focus on shared materials
- **Success/Error/Warning**: Standard semantic colors for feedback

**Accessibility Requirements**
- All text must meet WCAG AA contrast ratios (4.5:1 for normal text, 3:1 for large text)
- Don't rely on color alone to convey information
- Provide visual indicators beyond color (icons, text labels)

### Typography

**Font Choices**
- Use system fonts for performance and familiarity
- Fallback stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- Alternative: Use Google Fonts with `font-display: swap` for custom branding

**Type Scale**
- Establish clear hierarchy: H1 (homepage hero), H2 (page titles), H3 (section headers), H4 (card titles)
- Body text: 16px minimum for readability
- Small text (metadata, captions): 14px minimum
- Line height: 1.5 for body, 1.2 for headings

### Iconography

**Lucide React Icons**
- Use Lucide React as standard icon library (consistent with tech stack)
- Icon size: 16px (inline with text), 20px (buttons), 24px (standalone)
- Always pair icons with text labels for clarity
- Use aria-labels for icon-only buttons

**Common Icon Usage**
- `Search` for search bars
- `Upload`, `FileText`, `Link` for content submission
- `Heart`, `MessageSquare`, `Download` for engagement actions
- `Filter`, `SortAsc`, `SortDesc` for exploration controls
- `User`, `Settings`, `LogOut` for profile/account actions

### Spacing & Layout

**8px Grid System**
- Base unit: 8px for all spacing (margin, padding, gaps)
- Common values: 8px, 16px, 24px, 32px, 48px, 64px
- Use Tailwind spacing utilities: `p-2` (8px), `p-4` (16px), `p-6` (24px), etc.

**Layout Patterns for FrontHub**

**Dashboard Layout**
- Hero section: Service description + CTA (submit link)
- Grid section: Latest content (3-4 columns on desktop, 1-2 on mobile)
- Grid section: Popular content with metrics visible

**Explore Page Layout**
- Search bar + filters at top (sticky on scroll)
- Grid of content cards (responsive columns)
- "Load more" button or infinite scroll at bottom

**Detail Page Layout**
- Content metadata at top (title, author, date, tags)
- Embedded viewer (PPT/PDF) as main focus
- Sidebar: Stats, actions (like, download), related content
- Comments section at bottom

### Component Patterns for Knowledge Sharing

**Content Card Component**
- Thumbnail or icon representing content type
- Title (truncated with ellipsis after 2 lines)
- Author name with avatar
- Metadata: date, views, likes
- Tags (max 3 visible with "+X more" indicator)
- Hover state: Subtle elevation change

**Tag System**
- Use `Badge` component with consistent styling
- Color-code by category if needed (technology tags = blue, topic tags = green, etc.)
- Make tags clickable to filter by that tag
- Allow multi-tag filtering (AND logic)

**User Profile Display**
- Avatar with fallback to initials
- Name + role/title
- Contribution count
- Link to profile page

**File Upload UI**
- Drag-and-drop zone with clear instructions
- Show file type restrictions (PPT, PPTX, PDF)
- Display file size limits
- Preview uploaded files before submission
- Progress indicator for uploads

**Engagement Indicators**
- View count with eye icon
- Like button with heart icon (filled when liked)
- Download count with download icon
- Comment count with message icon

## Responsive Design Breakpoints

```typescript
// Tailwind default breakpoints (customize if needed)
sm: '640px'   // Mobile landscape, small tablets
md: '768px'   // Tablets
lg: '1024px'  // Laptops
xl: '1280px'  // Desktops
2xl: '1536px' // Large desktops
```

**Mobile-First Approach**
- Start with mobile layout as base
- Add complexity at larger breakpoints
- Hide secondary information on mobile (show on demand)
- Stack grid columns on mobile (1 column), expand on desktop (3-4 columns)

## Accessibility Checklist

### Keyboard Navigation
- [ ] All interactive elements accessible via Tab key
- [ ] Logical tab order follows visual layout
- [ ] Focus indicators clearly visible
- [ ] Escape key closes modals/dialogs
- [ ] Enter key submits forms

### Screen Reader Support
- [ ] All images have descriptive alt text
- [ ] Form inputs have associated labels
- [ ] ARIA landmarks for page regions (nav, main, aside)
- [ ] ARIA live regions for dynamic content updates
- [ ] Semantic HTML (header, nav, main, article, footer)

### Visual Accessibility
- [ ] Color contrast meets WCAG AA standards
- [ ] Text resizable up to 200% without breaking layout
- [ ] Focus indicators visible for all interactive elements
- [ ] No information conveyed by color alone
- [ ] Sufficient spacing between interactive elements

## Animation & Motion

**Performance-First Animations**
- Use CSS transforms and opacity for animations (GPU-accelerated)
- Avoid animating width, height, top, left (causes layout reflow)
- Keep animations under 300ms for UI feedback
- Provide `prefers-reduced-motion` alternatives

**Meaningful Animations**
- Fade in content on page load
- Slide in modals/dialogs
- Subtle hover states (scale, shadow, color change)
- Loading spinners for async operations
- Skeleton loaders for content placeholders

**Tailwind Animation Classes**
- `animate-spin` for loading spinners
- `animate-pulse` for skeleton loaders
- `transition-all duration-200` for hover states
- Custom animations via Tailwind config when needed

## Performance Optimization

### Image Optimization
- Use Next.js `Image` component for automatic optimization
- Provide `width` and `height` to prevent layout shift
- Use `loading="lazy"` for images below the fold
- Serve WebP format with fallbacks
- Use appropriate image sizes for responsive layouts

### Code Splitting
- Lazy load heavy components (PDF viewer, presentation viewer)
- Use dynamic imports for routes
- Split vendor bundles appropriately
- Monitor bundle size with `@next/bundle-analyzer`

### Rendering Strategy
- Use Server Components by default in Next.js App Router
- Only use Client Components when needed (interactivity, state, browser APIs)
- Implement proper loading states
- Cache API responses where appropriate

## Design Handoff & Collaboration

### Designer-Developer Workflow
- Design in tools that export to code (Figma with Tailwind plugins recommended)
- Use consistent naming between design and code (component names, colors, spacing)
- Document component variants and states in design files
- Include mobile, tablet, desktop views for all key screens

### Component Documentation
- Document props and usage for custom components
- Include examples of different states (loading, error, empty, success)
- Show variants and combinations
- Note any accessibility considerations

## Testing UI/UX

### Visual Testing
- Test in multiple browsers (Chrome, Firefox, Safari, Edge)
- Test on real devices when possible
- Use browser dev tools for responsive testing
- Check for layout shifts and visual bugs

### Usability Testing
- Conduct user testing with team members (FrontHub users)
- Observe first-time user experience
- Gather feedback on discoverability and navigation
- Iterate based on actual usage patterns

### Automated Testing
- Use React Testing Library for component tests
- Test user interactions and accessibility
- Verify proper ARIA attributes
- Check keyboard navigation programmatically

## Resources & References

### Official Documentation
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Radix UI Primitives](https://www.radix-ui.com/primitives)
- [Lucide Icons](https://lucide.dev)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

### Design Inspiration
- [Dribbble - Dashboard Designs](https://dribbble.com/tags/dashboard)
- [Behance - Web Design](https://www.behance.net/search/projects?search=web+design)
- Look at successful knowledge platforms: Notion, Confluence, GitHub Discussions

### Tools
- Figma for design mockups
- Chrome DevTools for debugging and performance
- Lighthouse for accessibility and performance audits
- WAVE browser extension for accessibility testing
