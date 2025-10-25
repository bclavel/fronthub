# Accessibility Best Practices

## Context

HTML structure, semantic markup, and accessibility guidelines for Agent OS projects.

**Related Standards:**
- See `global/ui-design.md` for comprehensive accessibility checklist and WCAG compliance guidelines
- See `frontend/components.md` for React component accessibility patterns

## Accessibility Guidelines

- **Semantic HTML**: Use appropriate HTML elements (nav, main, button, etc.) that convey meaning to assistive technologies
- **Keyboard Navigation**: Ensure all interactive elements are accessible via keyboard with visible focus indicators
- **Color Contrast**: Maintain sufficient contrast ratios (4.5:1 for normal text) and don't rely solely on color to convey information
- **Alternative Text**: Provide descriptive alt text for images and meaningful labels for all form inputs
- **Screen Reader Testing**: Test and verify that all views are accessible on screen reading devices
- **ARIA When Needed**: Use ARIA attributes to enhance complex components when semantic HTML isn't sufficient
- **Logical Heading Structure**: Use heading levels (h1-h6) in proper order to create a clear document outline
- **Focus Management**: Manage focus appropriately in dynamic content, modals, and single-page applications

## HTML Structure Rules

### Formatting
- Use 2 spaces for indentation (no tabs)
- Place nested elements on new lines with proper indentation
- Content between tags should be on its own line when multi-line

### Attribute Formatting
- Place each HTML attribute on its own line
- Align attributes vertically
- Keep the closing `>` on the same line as the last attribute

## Example HTML Structure

```html
<div class="container">
  <header class="flex flex-col space-y-2
                 md:flex-row md:space-y-0 md:space-x-4">
    <h1 class="text-primary dark:text-primary-300">
      Page Title
    </h1>
    <nav class="flex flex-col space-y-2
                md:flex-row md:space-y-0 md:space-x-4">
      <a href="/"
         class="btn-ghost">
        Home
      </a>
      <a href="/about"
         class="btn-ghost">
        About
      </a>
    </nav>
  </header>
</div>
```

## Semantic HTML Best Practices

### Use Proper Elements
- Use `<nav>` for navigation
- Use `<main>` for main content
- Use `<article>` for standalone content
- Use `<section>` for thematic groupings
- Use `<aside>` for complementary content
- Use `<header>` and `<footer>` appropriately
- Use `<button>` for actions, `<a>` for navigation

### Form Accessibility
- Always use `<label>` elements with form inputs
- Use `for` attribute to associate labels with inputs
- Provide clear error messages
- Use appropriate input types (email, tel, number, etc.)
- Group related form fields with `<fieldset>` and `<legend>`

### Images and Media
- Always provide meaningful `alt` text for images
- Use empty `alt=""` for decorative images
- Provide captions for videos with `<track>`
- Ensure media controls are keyboard accessible

## ARIA Best Practices

### When to Use ARIA
- Only when semantic HTML isn't sufficient
- For complex widgets (tabs, accordions, modals)
- To announce dynamic content changes
- To enhance screen reader experience

### Common ARIA Patterns
```html
<!-- Modal dialog -->
<div role="dialog"
     aria-labelledby="dialog-title"
     aria-modal="true">
  <h2 id="dialog-title">Confirmation</h2>
  <p>Are you sure?</p>
</div>

<!-- Loading state -->
<div aria-live="polite"
     aria-busy="true">
  Loading...
</div>

<!-- Tab panel -->
<div role="tabpanel"
     aria-labelledby="tab-1"
     id="panel-1">
  Tab content
</div>
```

## Keyboard Navigation

### Focus Management
- Ensure logical tab order
- Provide visible focus indicators
- Trap focus in modals
- Return focus after modal closes
- Use `tabindex="0"` to add elements to tab order
- Use `tabindex="-1"` to remove from tab order but allow programmatic focus

### Keyboard Shortcuts
- Implement standard keyboard patterns (Esc to close, Enter to submit, etc.)
- Provide keyboard alternatives for mouse-only interactions
- Document custom keyboard shortcuts

## Testing Accessibility

### Tools
- Use automated testing tools (axe, Lighthouse)
- Test with screen readers (VoiceOver, NVDA, JAWS)
- Test keyboard navigation without mouse
- Check color contrast ratios

### Manual Testing
- Navigate entire site using only keyboard
- Test with screen reader enabled
- Verify all images have alt text
- Check form validation and error messages
- Test dynamic content updates
