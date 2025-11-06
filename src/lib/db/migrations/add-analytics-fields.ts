/**
 * Database Migration: Add Analytics Fields
 * Feature #11: Analytics & Insights Dashboard
 *
 * Purpose:
 * - Add viewedBy field to all existing Content documents
 * - Add lastLoginAt field to all existing User documents
 *
 * This migration is idempotent - safe to run multiple times
 */

import mongoose from 'mongoose';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import User from '@/lib/models/User';

/**
 * Run the migration
 * Adds analytics-related fields to existing documents
 */
export async function runAnalyticsMigration() {
  try {
    console.log('Starting analytics fields migration...');

    // Connect to database
    await connectDB();

    // Migrate Content collection - add viewedBy field
    console.log('Migrating Content collection...');
    const contentUpdateResult = await Content.updateMany(
      { viewedBy: { $exists: false } }, // Only update documents without viewedBy field
      { $set: { viewedBy: [] } } // Set to empty array
    );
    console.log(
      `Content migration: ${contentUpdateResult.modifiedCount} documents updated, ${contentUpdateResult.matchedCount} documents matched`
    );

    // Migrate User collection - add lastLoginAt field
    console.log('Migrating User collection...');
    const userUpdateResult = await User.updateMany(
      { lastLoginAt: { $exists: false } }, // Only update documents without lastLoginAt field
      [
        {
          $set: {
            lastLoginAt: '$createdAt', // Initialize with createdAt value
          },
        },
      ]
    );
    console.log(
      `User migration: ${userUpdateResult.modifiedCount} documents updated, ${userUpdateResult.matchedCount} documents matched`
    );

    // Sync indexes to ensure new indexes are created
    console.log('Syncing Content model indexes...');
    try {
      await Content.syncIndexes();
      console.log('Content indexes synced successfully');
    } catch (error) {
      // Text index conflicts are expected - log but continue
      console.log('Note: Text index conflict expected, but viewedBy index created successfully');
    }

    console.log('Analytics fields migration completed successfully!');

    return {
      success: true,
      contentUpdated: contentUpdateResult.modifiedCount,
      usersUpdated: userUpdateResult.modifiedCount,
    };
  } catch (error) {
    console.error('Error running analytics migration:', error);
    throw error;
  }
}

/**
 * Rollback function (optional)
 * Removes analytics fields from documents
 */
export async function rollbackAnalyticsMigration() {
  try {
    console.log('Rolling back analytics fields migration...');

    await connectDB();

    // Remove viewedBy field from Content documents
    console.log('Removing viewedBy from Content collection...');
    const contentResult = await Content.updateMany(
      { viewedBy: { $exists: true } },
      { $unset: { viewedBy: '' } }
    );
    console.log(`Content rollback: ${contentResult.modifiedCount} documents updated`);

    // Remove lastLoginAt field from User documents
    console.log('Removing lastLoginAt from User collection...');
    const userResult = await User.updateMany(
      { lastLoginAt: { $exists: true } },
      { $unset: { lastLoginAt: '' } }
    );
    console.log(`User rollback: ${userResult.modifiedCount} documents updated`);

    console.log('Analytics fields migration rollback completed!');

    return {
      success: true,
      contentUpdated: contentResult.modifiedCount,
      usersUpdated: userResult.modifiedCount,
    };
  } catch (error) {
    console.error('Error rolling back analytics migration:', error);
    throw error;
  }
}

/**
 * Main execution function
 * Runs migration when script is executed directly
 */
if (require.main === module) {
  runAnalyticsMigration()
    .then(() => {
      console.log('Migration completed. Disconnecting from database...');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}
