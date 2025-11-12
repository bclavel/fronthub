/**
 * POST /api/analytics
 * Public endpoint for tracking analytics events
 * Accepts event data and stores it in the database
 * Uses centralized error handling for consistent responses
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db/mongodb';
import AnalyticsEvent from '@/lib/models/AnalyticsEvent';
import { handleApiError, ValidationError } from '@/lib/api/error-handler';
import mongoose from 'mongoose';

/**
 * Zod schema for analytics event validation
 * Enforces event type, pathname, and sessionId requirements
 */
const analyticsEventSchema = z.object({
  eventType: z.enum(['pageView', 'click', 'formSubmit', 'navigation'], {
    errorMap: () => ({ message: 'Event type must be one of: pageView, click, formSubmit, navigation' }),
  }),
  pathname: z.string().min(1, 'Pathname is required'),
  sessionId: z.string().min(1, 'Session ID is required'),
  userId: z.string().optional(),
  contentId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

/**
 * POST handler for analytics event tracking
 * Validates event data, stores it in MongoDB, and logs in development mode
 * Returns success status and event ID
 */
export async function POST(request: NextRequest) {
  try {
    // Connect to database
    await connectDB();

    // Parse request body
    const body = await request.json();

    // Validate request body with Zod schema
    const validationResult = analyticsEventSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.errors[0];
      throw new ValidationError(
        `Invalid event data: ${firstError.message}`,
        firstError.path.join('.')
      );
    }

    const { eventType, pathname, sessionId, userId, contentId, metadata } = validationResult.data;

    // Convert string IDs to ObjectIds if provided
    const userObjectId = userId ? new mongoose.Types.ObjectId(userId) : undefined;
    const contentObjectId = contentId ? new mongoose.Types.ObjectId(contentId) : undefined;

    // Create analytics event using model
    const event = await AnalyticsEvent.create({
      eventType,
      pathname,
      sessionId,
      userId: userObjectId,
      contentId: contentObjectId,
      metadata: metadata || {},
      timestamp: new Date(),
    });

    // Log event to console in development mode
    if (process.env.NODE_ENV === 'development') {
      console.log('[Analytics Event]', {
        eventType,
        pathname,
        sessionId,
        userId,
        contentId,
        metadata,
        eventId: String(event._id),
      });
    }

    // Return success response with event ID
    return NextResponse.json(
      {
        success: true,
        eventId: String(event._id),
      },
      { status: 201 }
    );
  } catch (error) {
    // Handle validation errors with 400 status
    if (error instanceof ValidationError) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
          field: error.field,
        },
        { status: 400 }
      );
    }

    // Handle all other errors with centralized handler
    return handleApiError(error);
  }
}
