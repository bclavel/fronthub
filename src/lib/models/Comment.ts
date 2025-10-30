/**
 * Comment model with Mongoose schema for MongoDB
 * Handles user comments on content with support for threaded replies
 */

import mongoose, { Schema, Document } from 'mongoose';

/**
 * Comment document interface extending Mongoose Document
 * Represents user comments on content with optional threading
 */
export interface IComment extends Document {
  contentId: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  text: string;
  parentId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Mongoose schema for Comment model
 * Enforces data validation, relationships, and indexes
 */
const CommentSchema = new Schema<IComment>(
  {
    contentId: {
      type: Schema.Types.ObjectId,
      ref: 'Content',
      required: [true, 'Content ID is required'],
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author is required'],
      index: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      minlength: [1, 'Comment text must be at least 1 character'],
      maxlength: [1000, 'Comment text must not exceed 1000 characters'],
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
      index: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

/**
 * Indexes for performance optimization
 * - Compound index on contentId and createdAt for fetching comments by content with sorting
 * - Index on author for user-specific queries
 * - Index on parentId for fetching replies efficiently
 */
CommentSchema.index({ contentId: 1, createdAt: -1 });

/**
 * Export Comment model
 * Uses existing model if already compiled (for hot reloading in development)
 */
export default mongoose.models.Comment ||
  mongoose.model<IComment>('Comment', CommentSchema);
