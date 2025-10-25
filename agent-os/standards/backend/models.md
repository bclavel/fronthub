# Database Model Best Practices

## Context

General database model guidelines for Agent OS projects. For MongoDB/Mongoose specific patterns, see `mongoose.md`.

## General Guidelines

- **Clear Naming**: Use singular names for models and plural for tables following your framework's conventions
- **Timestamps**: Include created and updated timestamps on all tables for auditing and debugging
- **Data Integrity**: Use database constraints (NOT NULL, UNIQUE, foreign keys) to enforce data rules at the database level
- **Appropriate Data Types**: Choose data types that match the data's purpose and size requirements
- **Indexes on Foreign Keys**: Index foreign key columns and other frequently queried fields for performance
- **Validation at Multiple Layers**: Implement validation at both model and database levels for defense in depth
- **Relationship Clarity**: Define relationships clearly with appropriate cascade behaviors and naming conventions
- **Avoid Over-Normalization**: Balance normalization with practical query performance needs

## Field Naming Conventions

- Use camelCase for field names in MongoDB/Mongoose
- Use snake_case for field names in SQL databases
- Use descriptive, clear names
- Avoid abbreviations when possible
- Use consistent naming patterns
- Prefix boolean fields with `is`, `has`, `can`

## Validation Strategy

### Schema-Level Validation
- Define validation rules at the schema/model level
- Use appropriate validators for data types
- Implement custom validation when needed
- Provide clear error messages

### Zod Integration
- Use Zod schemas for API-level validation
- Validate input data before database operations
- Use Zod for response validation
- Share Zod schemas between frontend and backend

## Performance Optimization

### Indexing
- Create indexes for frequently queried fields
- Use compound indexes for complex queries
- Index foreign key columns
- Monitor and optimize index usage
- Remove unused indexes

### Query Patterns
- Use specific queries over general ones
- Implement proper pagination
- Use projection to reduce data transfer
- Use aggregation for complex operations
- Monitor query performance

## Security

### Data Protection
- Hash sensitive data (passwords, tokens)
- Use proper encryption for sensitive fields
- Implement access controls at model level
- Validate all inputs
- Prevent injection attacks

### Best Practices
- Never store plain text passwords
- Use environment variables for sensitive configuration
- Implement proper authentication and authorization
- Log security-related events
- Regular security audits

## Technology-Specific Guidelines

For detailed guidelines on specific technologies:
- **MongoDB/Mongoose**: See `backend/mongoose.md`
- **PostgreSQL/Prisma**: (Add your guidelines here)
- **MySQL/Sequelize**: (Add your guidelines here)

