/**
 * Migration: Compound Text Index for Content Model
 * Feature #10: Search Optimization & Performance
 * Date: 2025-11-05
 *
 * Purpose:
 * Replace separate text indexes on title and description fields with a single
 * compound text index on title, description, and tags fields for improved
 * full-text search performance.
 *
 * Changes:
 * - Remove: ContentSchema.index({ title: 'text' })
 * - Remove: ContentSchema.index({ description: 'text' })
 * - Add: ContentSchema.index({ title: 'text', description: 'text', tags: 'text' })
 *
 * Benefits:
 * - Single compound index reduces index maintenance overhead
 * - Enables efficient full-text search across all three fields
 * - Maintains compatibility with existing $text search queries
 * - MongoDB automatically handles text search scoring and relevance ranking
 *
 * Backward Compatibility:
 * - Existing queries using $text operator will continue to work without modification
 * - Text score projection and sorting remain compatible
 * - No application code changes required for basic search functionality
 */

import mongoose from 'mongoose';
import Content from '@/lib/models/Content';

/**
 * Migration: Up
 * Drops old text indexes and creates new compound text index
 */
export async function up(): Promise<void> {
  try {
    console.log('Starting text index migration...');

    // Connect to MongoDB (use existing connection if available)
    if (mongoose.connection.readyState !== 1) {
      const mongoUri = process.env.MONGODB_URI;
      if (!mongoUri) {
        throw new Error('MONGODB_URI environment variable is not defined');
      }
      await mongoose.connect(mongoUri);
      console.log('Connected to MongoDB');
    }

    // Get the Content collection
    const collection = Content.collection;

    // Get existing indexes
    const existingIndexes = await collection.indexes();
    console.log('Existing indexes:', JSON.stringify(existingIndexes, null, 2));

    // Drop old text indexes if they exist
    // Note: MongoDB only allows one text index per collection
    // We need to drop the old text index before creating the new one
    for (const index of existingIndexes) {
      // Check if this is a text index (will have _fts and _ftsx fields)
      if (index.key && (index.key._fts === 'text' || index.name?.includes('text'))) {
        console.log(`Dropping old text index: ${index.name}`);
        try {
          await collection.dropIndex(index.name as string);
          console.log(`Successfully dropped index: ${index.name}`);
        } catch (error) {
          console.error(`Error dropping index ${index.name}:`, error);
          // Continue to next index
        }
      }
    }

    // Sync indexes to create the new compound text index
    console.log('Creating new compound text index...');
    await Content.syncIndexes();
    console.log('Successfully created compound text index on title, description, and tags');

    // Verify the new index was created
    const newIndexes = await collection.indexes();
    console.log('New indexes:', JSON.stringify(newIndexes, null, 2));

    // Verify text index exists
    const hasTextIndex = newIndexes.some(
      (index) => index.key && index.key._fts === 'text'
    );

    if (!hasTextIndex) {
      throw new Error('Text index was not created successfully');
    }

    // Run explain plan to verify index usage
    console.log('Verifying index usage with explain plan...');
    const explainResult = await collection
      .find({ $text: { $search: 'test' } })
      .explain('executionStats');

    console.log('Explain plan:', JSON.stringify(explainResult, null, 2));

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

/**
 * Migration: Down
 * Reverts to separate text indexes on title and description
 * Note: This is for rollback purposes only
 */
export async function down(): Promise<void> {
  try {
    console.log('Rolling back text index migration...');

    // Connect to MongoDB (use existing connection if available)
    if (mongoose.connection.readyState !== 1) {
      const mongoUri = process.env.MONGODB_URI;
      if (!mongoUri) {
        throw new Error('MONGODB_URI environment variable is not defined');
      }
      await mongoose.connect(mongoUri);
      console.log('Connected to MongoDB');
    }

    // Get the Content collection
    const collection = Content.collection;

    // Get existing indexes
    const existingIndexes = await collection.indexes();

    // Drop compound text index if it exists
    for (const index of existingIndexes) {
      if (index.key && index.key._fts === 'text') {
        console.log(`Dropping compound text index: ${index.name}`);
        await collection.dropIndex(index.name as string);
        console.log(`Successfully dropped index: ${index.name}`);
      }
    }

    // Create separate text indexes (old behavior)
    console.log('Creating separate text indexes on title and description...');

    await collection.createIndex({ title: 'text' });
    console.log('Created text index on title field');

    // Note: MongoDB only allows one text index per collection
    // Cannot create separate text indexes on title AND description
    // This is a limitation of the rollback
    console.warn(
      'WARNING: Cannot create separate text indexes on both title and description'
    );
    console.warn('MongoDB only allows one text index per collection');
    console.warn('Using single text index on title field only');

    console.log('Rollback completed with limitations');
  } catch (error) {
    console.error('Rollback failed:', error);
    throw error;
  }
}

/**
 * Main execution function
 * Run this script directly to perform the migration
 */
async function main() {
  const command = process.argv[2];

  try {
    if (command === 'up') {
      await up();
    } else if (command === 'down') {
      await down();
    } else {
      console.error('Usage: ts-node migration.ts [up|down]');
      process.exit(1);
    }

    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

// Run main function if this script is executed directly
if (require.main === module) {
  main();
}
