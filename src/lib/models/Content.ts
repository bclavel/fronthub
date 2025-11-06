/**
 * Content model with Mongoose schema for MongoDB
 * Handles content submissions including presentations, PDFs, and external links
 */

import mongoose, { Schema, Document, Model } from 'mongoose';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * Content document interface extending Mongoose Document
 * Represents submitted content in the knowledge platform
 */
export interface IContent extends Document {
  title: string;
  description: string;
  type: 'presentation' | 'pdf' | 'link';
  tags: string[];
  submittedAt: Date;
  author: mongoose.Types.ObjectId;
  fileUrl?: string;
  externalUrl?: string;
  fileName?: string;
  fileSize?: number;
  thumbnailUrl?: string;
  thumbnailStatus?: 'pending' | 'generated' | 'failed';
  viewCount: number;
  viewedBy: mongoose.Types.ObjectId[];
  likeCount: number;
  likedBy: mongoose.Types.ObjectId[];
  downloadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Content model interface with static methods
 */
export interface IContentModel extends Model<IContent> {
  getCommentCount(contentId: mongoose.Types.ObjectId | string): Promise<number>;
}

/**
 * Mongoose schema for Content model
 * Enforces data validation, uniqueness constraints, and indexes
 */
const ContentSchema = new Schema<IContent, IContentModel>(
  {
    title: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    type: {
      type: String,
      enum: ['presentation', 'pdf', 'link'],
      required: [true, 'Content type is required'],
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (tags: string[]) {
          return tags.every((tag) => tag.trim().length > 0);
        },
        message: 'All tags must be non-empty strings',
      },
    },
    submittedAt: {
      type: Date,
      required: [true, 'Submission date is required'],
      default: Date.now,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author is required'],
    },
    fileUrl: {
      type: String,
      trim: true,
    },
    externalUrl: {
      type: String,
      trim: true,
    },
    fileName: {
      type: String,
      trim: true,
    },
    fileSize: {
      type: Number,
      min: [0, 'File size cannot be negative'],
    },
    thumbnailUrl: {
      type: String,
      trim: true,
    },
    thumbnailStatus: {
      type: String,
      enum: ['pending', 'generated', 'failed'],
      default: 'pending',
    },
    viewCount: {
      type: Number,
      default: 0,
      min: [0, 'View count cannot be negative'],
    },
    viewedBy: {
      type: [Schema.Types.ObjectId],
      ref: 'User',
      default: [],
    },
    likeCount: {
      type: Number,
      default: 0,
      min: [0, 'Like count cannot be negative'],
    },
    likedBy: {
      type: [Schema.Types.ObjectId],
      ref: 'User',
      default: [],
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: [0, 'Download count cannot be negative'],
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

/**
 * Custom validation to ensure at least one of fileUrl or externalUrl is present
 */
ContentSchema.pre('validate', function (next) {
  if (!this.fileUrl && !this.externalUrl) {
    this.invalidate(
      'fileUrl',
      'At least one of fileUrl or externalUrl must be present'
    );
    this.invalidate(
      'externalUrl',
      'At least one of fileUrl or externalUrl must be present'
    );
  }

  // If type is 'link', externalUrl must be present
  if (this.type === 'link' && !this.externalUrl) {
    this.invalidate('externalUrl', 'External URL is required for link type');
  }

  // If type is 'presentation' or 'pdf', fileUrl must be present
  if (
    (this.type === 'presentation' || this.type === 'pdf') &&
    !this.fileUrl
  ) {
    this.invalidate('fileUrl', 'File URL is required for file-based content');
  }

  next();
});

/**
 * Pre-save middleware to set title to fileName if title is empty
 */
ContentSchema.pre('save', function (next) {
  if (!this.title && this.fileName) {
    this.title = this.fileName;
  }
  next();
});

/**
 * Pre-remove middleware to delete associated files when content is deleted
 * Deletes original file, thumbnail, and converted PDF from filesystem
 * Errors are logged but don't fail the content deletion operation
 */
ContentSchema.pre('deleteOne', { document: true, query: false }, async function (next) {
  try {
    const publicDir = path.join(process.cwd(), 'public');

    // Delete original file if exists
    if (this.fileUrl) {
      const originalFilePath = path.join(publicDir, this.fileUrl.replace(/^\//, ''));
      try {
        await fs.unlink(originalFilePath);
        console.log(`Deleted original file: ${originalFilePath}`);
      } catch (error) {
        console.error(`Error deleting original file ${originalFilePath}:`, error);
        // Continue execution - don't block content deletion
      }
    }

    // Delete thumbnail if exists
    if (this.thumbnailUrl) {
      const thumbnailPath = path.join(publicDir, this.thumbnailUrl.replace(/^\//, ''));
      try {
        await fs.unlink(thumbnailPath);
        console.log(`Deleted thumbnail: ${thumbnailPath}`);
      } catch (error) {
        console.error(`Error deleting thumbnail ${thumbnailPath}:`, error);
        // Continue execution - don't block content deletion
      }
    }

    // Delete converted PDF if exists
    if (this.fileUrl) {
      const fileName = path.basename(this.fileUrl);
      const nameWithoutExt = path.parse(fileName).name;
      const convertedPdfPath = path.join(publicDir, 'uploads', 'converted', `${nameWithoutExt}.pdf`);
      try {
        await fs.unlink(convertedPdfPath);
        console.log(`Deleted converted PDF: ${convertedPdfPath}`);
      } catch (error) {
        // No logging needed - converted PDF may not exist for all file types
        // This is expected for PDFs and link content types
      }
    }

    next();
  } catch (error) {
    console.error('Error in pre-remove middleware:', error);
    // Don't block content deletion even if file cleanup fails
    next();
  }
});

/**
 * Static method to calculate comment count for a specific content
 * Uses aggregation for efficient counting
 */
ContentSchema.statics.getCommentCount = async function (
  contentId: mongoose.Types.ObjectId | string
): Promise<number> {
  const Comment = mongoose.models.Comment || (await import('./Comment')).default;

  const count = await Comment.countDocuments({
    contentId: new mongoose.Types.ObjectId(contentId.toString())
  });

  return count;
};

/**
 * Indexes for performance optimization
 *
 * Compound text index for full-text search (Feature #10)
 * Purpose: Enable efficient full-text search across title, description, and tags
 *
 * Query patterns supported:
 * 1. Text search across multiple fields
 *    - MongoDB $text operator: { $text: { $search: 'search term' } }
 *    - Searches title, description, and tags simultaneously
 * 2. Text score projection and sorting
 *    - Project score: .select({ score: { $meta: 'textScore' } })
 *    - Sort by relevance: .sort({ score: { $meta: 'textScore' } })
 * 3. Combined with other filters
 *    - Can be used with type, author, date filters
 *
 * Index benefits:
 * - Single text index reduces index maintenance overhead vs separate indexes
 * - MongoDB automatically handles text search scoring and relevance ranking
 * - Supports case-insensitive search
 * - Automatically tokenizes and stems search terms
 *
 * Note: MongoDB only allows one text index per collection. This compound index
 * replaces the previous separate text indexes on title and description.
 */
ContentSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Additional indexes for filtering and sorting
ContentSchema.index({ tags: 1 });
ContentSchema.index({ author: 1 });
ContentSchema.index({ submittedAt: -1 });

/**
 * Index for unique view tracking (Feature #11 - Analytics & Insights)
 * Purpose: Optimize queries that check if a user has viewed content
 * Used in view tracking endpoint to efficiently check viewedBy array membership
 */
ContentSchema.index({ viewedBy: 1 });

/**
 * Compound index for recommendation queries
 * Purpose: Optimize related content and author content queries
 *
 * Query patterns supported:
 * 1. Tag-based content lookup with engagement sorting
 *    - Filter by tags array using $in operator
 *    - Sort by engagement metrics (viewCount, likeCount)
 * 2. Author-based content lookup with engagement sorting
 *    - Filter by author ObjectId
 *    - Sort by engagement metrics
 * 3. Combined tag + author filtering with engagement
 *    - Used in recommendation algorithm for same-author prioritization
 *
 * Index order rationale:
 * - tags (1): Ascending, supports array membership queries
 * - author (1): Ascending, enables author filtering
 * - viewCount (-1): Descending, prioritizes popular content
 * - likeCount (-1): Descending, combined with viewCount for engagement score
 *
 * Performance target: Related content queries < 200ms
 */
ContentSchema.index({
  tags: 1,
  author: 1,
  viewCount: -1,
  likeCount: -1
});

/**
 * Export Content model
 * Uses existing model if already compiled (for hot reloading in development)
 */
export default (mongoose.models.Content as IContentModel) ||
  mongoose.model<IContent, IContentModel>('Content', ContentSchema);
