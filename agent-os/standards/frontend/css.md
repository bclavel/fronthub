# CSS Best Practices

## Context

CSS and Tailwind CSS specific code style rules for Agent OS projects.

We always use the latest version of TailwindCSS for all CSS.

**Related Standards:**
- See `global/ui-design.md` for comprehensive Tailwind CSS usage guidelines, spacing system, and design tokens
- See `frontend/components.md` for component styling patterns

## General Guidelines

- **Consistent Methodology**: Apply and stick to the project's consistent CSS methodology (Tailwind, BEM, utility classes, CSS modules, etc.) across the entire project
- **Avoid Overriding Framework Styles**: Work with your framework's patterns rather than fighting against them with excessive overrides
- **Maintain Design System**: Establish and document design tokens (colors, spacing, typography) for consistency
- **Minimize Custom CSS**: Leverage framework utilities and components to reduce custom CSS maintenance burden
- **Performance Considerations**: Optimize for production with CSS purging/tree-shaking to remove unused styles

## Tailwind CSS Multi-line Formatting

We use a unique multi-line formatting style when writing Tailwind CSS classes in HTML markup and JSX/TSX, where the classes for each responsive size are written on their own dedicated line.

### Multi-line Class Rules

- The top-most line should be the smallest size (no responsive prefix). Each line below it should be the next responsive size up.
- Each line of CSS classes should be aligned vertically.
- `focus` and `hover` classes should be on their own additional dedicated lines.
- We implement one additional responsive breakpoint size called 'xs' which represents 400px.
- If there are any custom CSS classes being used, those should be included at the start of the first line.

### Example of Multi-line Tailwind CSS Classes

```html
<div class="custom-cta bg-gray-50 dark:bg-gray-900 p-4 rounded cursor-pointer w-full
            hover:bg-gray-100 dark:hover:bg-gray-800
            xs:p-6
            sm:p-8 sm:font-medium
            md:p-10 md:text-lg
            lg:p-12 lg:text-xl lg:font-semibold lg:w-3/5
            xl:p-14 xl:text-2xl
            2xl:p-16 2xl:text-3xl 2xl:font-bold 2xl:w-3/4">
  I'm a call-to-action!
</div>
```

### Benefits of This Approach

- Easy to read and understand responsive behavior at a glance
- Clear separation between base styles, interactions, and responsive variants
- Simplifies code reviews by making changes to specific breakpoints obvious
- Maintains consistency across the codebase

## Dark Mode Support

- Use Tailwind's dark mode utilities (`dark:`) consistently
- Always provide dark mode variants for colored elements
- Test components in both light and dark modes

## Component Styling

- Use className for styling
- Implement dark mode support
- Use consistent spacing
- Follow design system
