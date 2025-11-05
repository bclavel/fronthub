# Database Migrations

This directory contains database migration scripts for the front-knowledge application.

## Migration: Compound Text Index (2025-11-05)

### Overview
Migration to replace separate text indexes on `title` and `description` with a single compound text index on `title`, `description`, and `tags` fields.

### Migration File
`2025-11-05-compound-text-index-migration.ts`

### Purpose
- Improve full-text search performance across multiple fields
- Reduce index maintenance overhead
- Enable search across tags field in addition to title and description
- Maintain backward compatibility with existing `$text` search queries

### Production Deployment Steps

#### Prerequisites
1. Ensure you have a backup of the production database
2. Verify MongoDB version supports compound text indexes (MongoDB 2.6+)
3. Schedule maintenance window for index recreation (recommended but not required)
4. Review current text index usage with MongoDB Atlas monitoring or explain plans

#### Step 1: Pre-Deployment Verification
```bash
# Connect to production MongoDB
mongo <production-connection-string>

# Check existing indexes
use <database-name>
db.contents.getIndexes()

# Verify current text indexes
db.contents.getIndexes().filter(idx => idx.key._fts === 'text')

# Check database size and plan index build time
db.contents.stats()
```

#### Step 2: Run Migration (Automatic with Model)
The migration happens automatically when the application starts and the Content model is loaded:

1. Deploy the updated Content model code to production
2. The new compound text index will be created automatically via `Content.syncIndexes()`
3. MongoDB will drop old text indexes and create the new compound index

**Note:** Index creation is non-blocking in MongoDB. The application will remain available during index creation.

#### Step 3: Manual Migration (Optional)
If you prefer to run the migration manually before deployment:

```bash
# Set environment variable
export MONGODB_URI=<production-connection-string>

# Run migration up
npx ts-node src/scripts/migrations/2025-11-05-compound-text-index-migration.ts up
```

#### Step 4: Verify Migration Success
```bash
# Connect to production MongoDB
mongo <production-connection-string>

# Check new indexes
use <database-name>
db.contents.getIndexes()

# Verify compound text index exists
db.contents.getIndexes().filter(idx =>
  idx.key._fts === 'text' &&
  idx.weights &&
  idx.weights.title &&
  idx.weights.description &&
  idx.weights.tags
)

# Test text search query
db.contents.find({ $text: { $search: 'react' } }).limit(5)

# Verify index usage with explain plan
db.contents.find({ $text: { $search: 'react' } }).explain('executionStats')
```

#### Step 5: Monitor Performance
After deployment, monitor:
- Search query execution times
- Index usage metrics in MongoDB Atlas
- Application logs for any index-related errors
- User-reported search issues

### Rollback Steps

If issues arise and you need to rollback:

```bash
# Set environment variable
export MONGODB_URI=<production-connection-string>

# Run migration down (WARNING: Limited functionality)
npx ts-node src/scripts/migrations/2025-11-05-compound-text-index-migration.ts down
```

**Important:** The rollback has limitations because MongoDB only allows one text index per collection. Rolling back will create a text index on `title` only, not separate indexes on both `title` and `description`.

**Better Rollback Strategy:** Revert the Content model code to the previous version and restart the application. The old text indexes will be recreated automatically.

### Testing in Staging

Before production deployment, test in staging environment:

```bash
# Connect to staging
export MONGODB_URI=<staging-connection-string>

# Run migration
npx ts-node src/scripts/migrations/2025-11-05-compound-text-index-migration.ts up

# Run test suite
npm test -- text-index.test.ts

# Test search functionality manually
# - Search for content by title
# - Search for content by description
# - Search for content by tags
# - Verify results are ranked by relevance
```

### Expected Downtime
- **Zero downtime:** Index creation is non-blocking
- **Performance impact:** Minimal during index creation
- **Recommendation:** Deploy during low-traffic periods for optimal user experience

### Backward Compatibility
- Existing `$text` search queries will continue to work without modification
- Text score projection and sorting remain compatible
- No application code changes required for basic search functionality
- API responses remain unchanged

### Performance Expectations
- Search queries should use the compound text index (verify with explain plans)
- Query execution time should be similar or better than separate indexes
- Index size may be larger but more efficient for multi-field searches
- Search across tags field is now supported without additional queries

### Monitoring Checklist
- [ ] Verify compound text index exists in production
- [ ] Run explain plan to confirm index usage
- [ ] Test search functionality across all three fields
- [ ] Monitor query execution times
- [ ] Check for any error logs related to text search
- [ ] Verify search results are ranked by relevance (text score)
- [ ] Confirm no regression in existing search functionality

### Support
For issues or questions, contact the development team or refer to:
- MongoDB Text Index Documentation: https://docs.mongodb.com/manual/core/index-text/
- Feature #10 Spec: `/agent-os/specs/2025-11-05-search-optimization-and-performance/spec.md`
