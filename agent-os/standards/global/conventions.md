# General Development Conventions

## Context

Global development guidelines for Agent OS projects.

## Project Organization

- **Consistent Project Structure**: Organize files and directories in a predictable, logical structure that team members can navigate easily
- **Clear Documentation**: Maintain up-to-date README files with setup instructions, architecture overview, and contribution guidelines
- **File Structure**: Keep files focused on a single responsibility
- **Group Related Functionality**: Keep related code together

## Version Control

- **Version Control Best Practices**: Use clear commit messages, feature branches, and meaningful pull/merge requests with descriptions
- **Feature Flags**: Use feature flags for incomplete features rather than long-lived feature branches
- **Changelog Maintenance**: Keep a changelog or release notes to track significant changes and improvements

## Configuration & Dependencies

- **Environment Configuration**: Use environment variables for configuration; never commit secrets or API keys to version control
- **Dependency Management**: Keep dependencies up-to-date and minimal; document why major dependencies are used
- **Choose Libraries Wisely**: When adding third-party dependencies:
  - Select the most popular and actively maintained option
  - Check the library's GitHub repository for:
    - Recent commits (within last 6 months)
    - Active issue resolution
    - Number of stars/downloads
    - Clear documentation

## Code Quality

- **Code Review Process**: Establish a consistent code review process with clear expectations for reviewers and authors
- **Testing Requirements**: Define what level of testing is required before merging (unit tests, integration tests, etc.)
- **Optimize for Readability**: Prioritize code clarity over micro-optimizations
- **Write Self-Documenting Code**: Use clear variable names and structure

## Core Principles

### Keep It Simple
- Implement code in the fewest lines possible
- Avoid over-engineering solutions
- Choose straightforward approaches over clever ones

### DRY (Don't Repeat Yourself)
- Extract repeated business logic to private methods
- Extract repeated UI markup to reusable components
- Create utility functions for common operations
