/**
 * AnalyticsEvent model with Mongoose schema for MongoDB
 * Handles analytics event tracking for user interactions
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Analytics event document interface extending Mongoose Document
 * Represents tracked user interactions and page views
 */
export interface IAnalyticsEvent extends Document {
  eventType: 'pageView' | 'click' | 'formSubmit' | 'navigation';
  userId?: mongoose.Types.ObjectId;
  sessionId: string;
  contentId?: mongoose.Types.ObjectId;
  pathname: string;
  metadata?: Record<string, any>;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * AnalyticsEvent model interface with static methods
 */
export interface IAnalyticsEventModel extends Model<IAnalyticsEvent> {
  createPageView(
    pathname: string,
    sessionId: string,
    userId?: mongoose.Types.ObjectId,
    contentId?: mongoose.Types.ObjectId,
    metadata?: Record<string, any>
  ): Promise<IAnalyticsEvent>;
  createClickEvent(
    pathname: string,
    elementId: string,
    sessionId: string,
    userId?: mongoose.Types.ObjectId,
    metadata?: Record<string, any>
  ): Promise<IAnalyticsEvent>;
  createFormSubmit(
    pathname: string,
    formType: string,
    sessionId: string,
    userId?: mongoose.Types.ObjectId,
    metadata?: Record<string, any>
  ): Promise<IAnalyticsEvent>;
}

/**
 * Mongoose schema for AnalyticsEvent model
 * Enforces data validation, enums, and indexes
 */
const AnalyticsEventSchema = new Schema<IAnalyticsEvent, IAnalyticsEventModel>(
  {
    eventType: {
      type: String,
      enum: ['pageView', 'click', 'formSubmit', 'navigation'],
      required: [true, 'Event type is required'],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    sessionId: {
      type: String,
      required: [true, 'Session ID is required'],
      trim: true,
    },
    contentId: {
      type: Schema.Types.ObjectId,
      ref: 'Content',
    },
    pathname: {
      type: String,
      required: [true, 'Pathname is required'],
      trim: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    timestamp: {
      type: Date,
      default: Date.now,
      required: [true, 'Timestamp is required'],
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

/**
 * Static method to create a page view event
 */
AnalyticsEventSchema.statics.createPageView = async function (
  pathname: string,
  sessionId: string,
  userId?: mongoose.Types.ObjectId,
  contentId?: mongoose.Types.ObjectId,
  metadata?: Record<string, any>
): Promise<IAnalyticsEvent> {
  return await this.create({
    eventType: 'pageView',
    pathname,
    sessionId,
    userId,
    contentId,
    metadata: metadata || {},
    timestamp: new Date(),
  });
};

/**
 * Static method to create a click event
 */
AnalyticsEventSchema.statics.createClickEvent = async function (
  pathname: string,
  elementId: string,
  sessionId: string,
  userId?: mongoose.Types.ObjectId,
  metadata?: Record<string, any>
): Promise<IAnalyticsEvent> {
  return await this.create({
    eventType: 'click',
    pathname,
    sessionId,
    userId,
    metadata: {
      ...metadata,
      elementId,
    },
    timestamp: new Date(),
  });
};

/**
 * Static method to create a form submission event
 */
AnalyticsEventSchema.statics.createFormSubmit = async function (
  pathname: string,
  formType: string,
  sessionId: string,
  userId?: mongoose.Types.ObjectId,
  metadata?: Record<string, any>
): Promise<IAnalyticsEvent> {
  return await this.create({
    eventType: 'formSubmit',
    pathname,
    sessionId,
    userId,
    metadata: {
      ...metadata,
      formType,
    },
    timestamp: new Date(),
  });
};

/**
 * Indexes for performance optimization
 *
 * Purpose: Enable efficient analytics queries
 * - timestamp: For time-based queries (recent events, date ranges)
 * - eventType: For filtering by event type
 * - contentId: For content-specific analytics
 * - sessionId: For session-based analytics
 */
AnalyticsEventSchema.index({ timestamp: -1 }); // Descending for recent events
AnalyticsEventSchema.index({ eventType: 1 });
AnalyticsEventSchema.index({ contentId: 1 });
AnalyticsEventSchema.index({ sessionId: 1 });

/**
 * Export AnalyticsEvent model
 * Uses existing model if already compiled (for hot reloading in development)
 */
export default (mongoose.models.AnalyticsEvent as IAnalyticsEventModel) ||
  mongoose.model<IAnalyticsEvent, IAnalyticsEventModel>('AnalyticsEvent', AnalyticsEventSchema);
