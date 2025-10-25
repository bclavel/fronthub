# Standards Integration Map

This document maps how the UI Design standards (`agent-os/standards/global/ui-design.md`) are integrated throughout the Agent OS system.

## Overview

The new **`ui-design.md`** standard file has been created and fully integrated into the documentation and agent system. This ensures that all UI/UX design work follows consistent guidelines aligned with FrontHub's product mission.

## Integration Points

### 1. Agent Configuration Files (`.claude/agents/agent-os/`)

#### ui-designer.md
**Status:** ✅ Fully Integrated

**References:**
- `@agent-os/standards/global/ui-design.md` (listed FIRST as primary reference)
- All frontend standards (accessibility, components, css, responsive)
- All global standards (coding-style, commenting, conventions, error-handling, tech-stack, validation)
- Testing standards

**Special Instructions Added:**
In Step 2 (Search for Existing Patterns), added explicit instruction:
> "**ALWAYS review `@agent-os/standards/global/ui-design.md`** - This is your PRIMARY reference for UI/UX guidelines, shadcn/ui component usage, design system principles, accessibility requirements, and design patterns aligned with the product mission."

#### frontend-verifier.md
**Status:** ✅ Fully Integrated

**References:**
- `@agent-os/standards/global/ui-design.md` (listed FIRST and labeled as "PRIMARY UI/UX Reference")
- All frontend standards
- All global standards
- Testing standards

**Special Formatting:**
Step 3 now highlights ui-design.md as the PRIMARY UI/UX Reference, followed by "Additional Standards" section.

### 2. Standards Documentation (`agent-os/standards/`)

#### standards/README.md
**Status:** ✅ Created

**Purpose:**
- Comprehensive index of all standards files
- Quick reference guides for different task types
- Explains how subagents use standards
- Documents the priority system when standards overlap

**Key Sections:**
- Directory structure overview
- Quick reference guide (highlights ui-design.md for UI/Design tasks)
- Standards priority rules
- How Claude Code agents use standards (specifically documents ui-designer behavior)
- Maintenance guidelines

#### standards/frontend/components.md
**Status:** ✅ Cross-Referenced

**Added at top:**
```markdown
**Related Standards:**
- See `global/ui-design.md` for comprehensive UI/UX guidelines, shadcn/ui usage, and design system principles
- See `frontend/accessibility.md` for accessibility requirements
- See `frontend/css.md` for Tailwind CSS formatting standards
```

#### standards/frontend/accessibility.md
**Status:** ✅ Cross-Referenced

**Added at top:**
```markdown
**Related Standards:**
- See `global/ui-design.md` for comprehensive accessibility checklist and WCAG compliance guidelines
- See `frontend/components.md` for React component accessibility patterns
```

#### standards/frontend/css.md
**Status:** ✅ Cross-Referenced

**Added at top:**
```markdown
**Related Standards:**
- See `global/ui-design.md` for comprehensive Tailwind CSS usage guidelines, spacing system, and design tokens
- See `frontend/components.md` for component styling patterns
```

### 3. Configuration Documentation

#### agent-os/CONFIG_README.md
**Status:** ✅ Updated

**Added to Standards Documentation section:**
```markdown
- `standards/global/ui-design.md` - UI/UX design standards, shadcn/ui usage, and accessibility
```

## Content Coverage of ui-design.md

The UI Design standards document provides comprehensive guidance on:

### Design Philosophy
- Clarity over cleverness
- Accessibility first (WCAG 2.1 AA minimum)
- Progressive disclosure
- Performance considerations

### UX Best Practices
- Navigation & information architecture
- Search-first design patterns
- Content layout and visual hierarchy
- Forms and data input patterns

### shadcn/ui Component Library
- Why shadcn/ui was chosen
- Component usage guidelines
- Composition patterns
- Common component patterns (buttons, dialogs, forms, data display)

### FrontHub-Specific Design System
- Color strategy aligned with product mission
- Typography standards
- Iconography using Lucide React
- Spacing (8px grid system)
- Layout patterns for Dashboard, Explore, and Detail pages
- Component patterns (content cards, tags, user profiles, file uploads)

### Technical Standards
- Responsive breakpoints (mobile-first)
- Animation guidelines (performance-first)
- Image and code optimization
- Accessibility checklist (keyboard navigation, screen readers, visual accessibility)

### Resources & References
- Links to official documentation
- Design inspiration sources
- Testing tools and workflows

## How Agents Use This Integration

### When ui-designer is invoked:

1. **Step 2: Search for Existing Patterns**
   - Agent MUST review `ui-design.md` as PRIMARY reference
   - Agent references product mission from `agent-os/product/mission.md`
   - Agent follows design patterns aligned with FrontHub goals

2. **Step 3: Implement**
   - All implementation follows ui-design.md guidelines
   - shadcn/ui components used according to documented patterns
   - Accessibility requirements from ui-design.md applied
   - Design system (colors, typography, spacing) followed

3. **Step 5: Document Implementation**
   - Implementation report includes "User Standards Compliance" section
   - Must document how implementation adheres to ui-design.md

### When frontend-verifier is invoked:

1. **Step 3: Analyze Standards**
   - ui-design.md is listed as PRIMARY UI/UX Reference
   - Verifier checks compliance with all design guidelines

2. **Step 8: Document Verification**
   - Verification report includes standards compliance section
   - Must verify adherence to ui-design.md guidelines

## Verification Checklist

Use this checklist to verify the integration is working:

- [ ] ui-designer agent lists `@agent-os/standards/global/ui-design.md` FIRST in standards list
- [ ] ui-designer agent has explicit instruction to review ui-design.md in Step 2
- [ ] frontend-verifier agent lists ui-design.md as PRIMARY reference
- [ ] frontend/components.md cross-references ui-design.md
- [ ] frontend/accessibility.md cross-references ui-design.md
- [ ] frontend/css.md cross-references ui-design.md
- [ ] CONFIG_README.md mentions ui-design.md
- [ ] standards/README.md documents ui-design.md and how agents use it

**Status:** ✅ All items verified and implemented

## Benefits of This Integration

1. **No Missing Guidelines:** ui-designer agent cannot miss the UI design standards because:
   - It's listed first in the standards list
   - It has explicit instruction to review it in the workflow
   - Related standards cross-reference it

2. **Consistent Design:** All UI work follows:
   - FrontHub product mission alignment
   - shadcn/ui best practices
   - Accessibility requirements (WCAG 2.1 AA)
   - Design system (colors, spacing, typography)

3. **Comprehensive Coverage:** Single source of truth for:
   - Component patterns
   - Layout guidelines
   - Responsive design
   - Animation standards
   - Performance optimization

4. **Easy Maintenance:**
   - Update ui-design.md → All agents automatically get updates
   - Cross-references ensure related standards stay synchronized
   - Clear documentation of integration points

## Future Enhancements

Consider adding:
- Visual examples/screenshots in ui-design.md
- Figma design file references
- Component library showcase
- Design tokens as code (colors.ts, spacing.ts, etc.)
- Storybook integration for component documentation

## Questions or Issues?

If you notice the ui-designer agent not following the guidelines:
1. Check that `ui-design.md` is listed first in the agent's standards list
2. Verify the agent is reading the file (check implementation reports)
3. Review if there are conflicting standards that need resolution
4. Update this integration map if new interconnections are needed
