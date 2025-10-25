# Agent OS - Configuration Files

This directory contains example configuration files aligned with the coding standards defined in the `standards/` directory.

## Files

### `.prettierrc.example`
Prettier configuration for consistent code formatting.

**Key settings:**
- 2 spaces for indentation (no tabs)
- Single quotes for strings
- Semicolons required
- ES5 trailing commas
- 100 character line width

**To use in your project:**
```bash
cp .prettierrc.example .prettierrc
```

### `.eslintrc.example.json`
ESLint configuration for TypeScript/Next.js projects.

**Key settings:**
- Next.js core web vitals rules
- TypeScript recommended rules
- Strict unused variables checking
- Console warnings (except warn/error)
- No var keyword allowed
- Prefer const over let

**To use in your project:**
```bash
cp .eslintrc.example.json .eslintrc.json
# or for projects using .js config
cp .eslintrc.example.json .eslintrc.js
```

## Installation

To set up formatting and linting in your project:

```bash
# Install dependencies
pnpm add -D prettier eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin eslint-config-next

# Copy configuration files
cp .prettierrc.example .prettierrc
cp .eslintrc.example.json .eslintrc.json

# Format your code
pnpm prettier --write .

# Lint your code
pnpm eslint . --ext .ts,.tsx,.js,.jsx
```

## VS Code Integration

Add to your `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact"
  ]
}
```

## Standards Documentation

For complete coding standards, see the `standards/` directory:
- `standards/global/coding-style.md` - General coding style guidelines
- `standards/global/ui-design.md` - UI/UX design standards, shadcn/ui usage, and accessibility
- `standards/frontend/` - Frontend-specific standards
- `standards/backend/` - Backend-specific standards
- `standards/testing/` - Testing guidelines
