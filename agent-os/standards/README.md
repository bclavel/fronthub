# Agent OS Standards Documentation

This directory contains comprehensive coding standards, best practices, and guidelines for Agent OS projects.

## Directory Structure

### Global Standards (`global/`)
Standards that apply across all aspects of the project:

- **`tech-stack.md`** - Technology choices and framework versions
- **`ui-design.md`** - UI/UX design standards, shadcn/ui usage, accessibility guidelines, and design system
- **`coding-style.md`** - General coding style and formatting rules
- **`conventions.md`** - Project organization and development conventions
- **`error-handling.md`** - Error handling patterns and best practices
- **`validation.md`** - Input validation and data integrity standards
- **`commenting.md`** - Code documentation and comment guidelines

### Frontend Standards (`frontend/`)
React/Next.js specific standards:

- **`components.md`** - React component patterns and Next.js App Router guidelines
- **`css.md`** - Tailwind CSS multi-line formatting and styling conventions
- **`accessibility.md`** - HTML structure, semantic markup, and accessibility requirements
- **`responsive.md`** - Responsive design patterns and breakpoints
- **`typescript.md`** - TypeScript usage and type safety guidelines

### Backend Standards (`backend/`)
Server-side and database standards:

- **`api.md`** - REST API design and endpoint conventions
- **`models.md`** - Data model design and schema patterns
- **`mongoose.md`** - MongoDB/Mongoose specific guidelines
- **`queries.md`** - Database query optimization and patterns
- **`migrations.md`** - Database migration best practices

### Testing Standards (`testing/`)
Test writing and quality assurance:

- **`test-writing.md`** - Testing patterns, coverage requirements, and best practices

## Quick Reference Guide

### For UI/Design Tasks
Start with these documents:
1. **`global/ui-design.md`** - Comprehensive UI/UX guidelines (PRIMARY REFERENCE)
2. `frontend/components.md` - React component patterns
3. `frontend/css.md` - Tailwind CSS formatting
4. `frontend/accessibility.md` - Accessibility requirements

### For Backend/API Tasks
Start with these documents:
1. `backend/api.md` - API design patterns
2. `backend/models.md` - Data modeling
3. `backend/mongoose.md` - MongoDB usage
4. `global/error-handling.md` - Error handling

### For Full-Stack Features
Review all relevant standards:
1. `global/tech-stack.md` - Understand the technology stack
2. `global/ui-design.md` - Design system and UI patterns
3. `frontend/components.md` - Component architecture
4. `backend/api.md` - API design
5. `testing/test-writing.md` - Testing requirements

## Standards Priority

When multiple standards apply:
1. **Project-specific standards** (if they exist) take precedence
2. **Global standards** apply to all code
3. **Domain-specific standards** (frontend/backend) provide additional context
4. When standards conflict, prefer the more specific standard

## How Claude Code Agents Use These Standards

### ui-designer Subagent
The `ui-designer` subagent automatically references:
- `global/ui-design.md` (primary reference for all UI work)
- `frontend/components.md` (for React/Next.js patterns)
- `frontend/css.md` (for Tailwind formatting)
- `frontend/accessibility.md` (for WCAG compliance)

### api-engineer Subagent
The `api-engineer` subagent automatically references:
- `backend/api.md`
- `backend/models.md`
- `global/error-handling.md`
- `global/validation.md`

### database-engineer Subagent
The `database-engineer` subagent automatically references:
- `backend/mongoose.md`
- `backend/models.md`
- `backend/migrations.md`
- `backend/queries.md`

### testing-engineer Subagent
The `testing-engineer` subagent automatically references:
- `testing/test-writing.md`
- Domain-specific standards based on what's being tested

## Maintaining Standards

### Adding New Standards
1. Determine the appropriate directory (global/frontend/backend/testing)
2. Create a markdown file with clear structure
3. Add cross-references to related standards
4. Update this README with the new standard
5. Update related standards to reference the new document

### Updating Existing Standards
1. Make changes to the specific standard file
2. Update related cross-references if needed
3. Document the change in project changelog if significant
4. Ensure all subagents that use this standard are aware of changes

### Cross-Referencing Standards
Always include a "Related Standards" section at the top of each document to help developers and agents find related information quickly.

Example:
```markdown
**Related Standards:**
- See `global/ui-design.md` for UI/UX guidelines
- See `frontend/components.md` for component patterns
```

## Getting Started

1. **Review Global Standards First** - Start with `global/tech-stack.md` and `global/conventions.md`
2. **Understand the Design System** - Read `global/ui-design.md` for UI work
3. **Check Domain Standards** - Review frontend or backend standards based on your task
4. **Follow Testing Standards** - Always reference `testing/test-writing.md` when writing tests

## Additional Resources

- Project configuration examples: See `../CONFIG_README.md`
- Product documentation: See `../product/` directory
- Migration guides: See `../MIGRATION_STANDARDS.md`
