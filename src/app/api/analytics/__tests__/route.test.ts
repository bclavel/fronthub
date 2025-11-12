/**
 * Tests for POST /api/analytics endpoint
 * Tests analytics event tracking and validation
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { POST } from '../route';
import { connectDB } from '@/lib/db/mongodb';
import AnalyticsEvent from '@/lib/models/AnalyticsEvent';
import mongoose from 'mongoose';

// Mock dependencies
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/AnalyticsEvent');

const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;

describe('POST /api/analytics', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectDB.mockResolvedValue(undefined as any);
  });

  /**
   * Test 1: Successfully create a page view event
   */
  it('should create a page view event successfully', async () => {
    const mockEventId = new mongoose.Types.ObjectId();
    const mockEvent = {
      _id: mockEventId,
      eventType: 'pageView',
      pathname: '/dashboard',
      sessionId: 'session-123',
      timestamp: new Date(),
    };

    (AnalyticsEvent.create as jest.Mock).mockResolvedValue(mockEvent);

    const request = new NextRequest('http://localhost:3000/api/analytics', {
      method: 'POST',
      body: JSON.stringify({
        eventType: 'pageView',
        pathname: '/dashboard',
        sessionId: 'session-123',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.eventId).toBe(mockEventId.toString());
    expect(AnalyticsEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'pageView',
        pathname: '/dashboard',
        sessionId: 'session-123',
      })
    );
  });

  /**
   * Test 2: Successfully create a click event with metadata
   */
  it('should create a click event with metadata', async () => {
    const mockEventId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();
    const mockEvent = {
      _id: mockEventId,
      eventType: 'click',
      pathname: '/content/123',
      sessionId: 'session-456',
      userId,
      metadata: { elementId: 'download-button' },
    };

    (AnalyticsEvent.create as jest.Mock).mockResolvedValue(mockEvent);

    const request = new NextRequest('http://localhost:3000/api/analytics', {
      method: 'POST',
      body: JSON.stringify({
        eventType: 'click',
        pathname: '/content/123',
        sessionId: 'session-456',
        userId: userId.toString(),
        metadata: { elementId: 'download-button' },
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(AnalyticsEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'click',
        metadata: { elementId: 'download-button' },
      })
    );
  });

  /**
   * Test 3: Validation error for missing eventType
   */
  it('should return 400 for missing eventType', async () => {
    const request = new NextRequest('http://localhost:3000/api/analytics', {
      method: 'POST',
      body: JSON.stringify({
        pathname: '/dashboard',
        sessionId: 'session-789',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Invalid event data');
  });

  /**
   * Test 4: Validation error for invalid eventType
   */
  it('should return 400 for invalid eventType', async () => {
    const request = new NextRequest('http://localhost:3000/api/analytics', {
      method: 'POST',
      body: JSON.stringify({
        eventType: 'invalidType',
        pathname: '/dashboard',
        sessionId: 'session-101',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Invalid event data');
  });

  /**
   * Test 5: Validation error for missing pathname
   */
  it('should return 400 for missing pathname', async () => {
    const request = new NextRequest('http://localhost:3000/api/analytics', {
      method: 'POST',
      body: JSON.stringify({
        eventType: 'pageView',
        sessionId: 'session-202',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
  });

  /**
   * Test 6: Validation error for missing sessionId
   */
  it('should return 400 for missing sessionId', async () => {
    const request = new NextRequest('http://localhost:3000/api/analytics', {
      method: 'POST',
      body: JSON.stringify({
        eventType: 'pageView',
        pathname: '/dashboard',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
  });

  /**
   * Test 7: Handle form submit event
   */
  it('should create a form submit event', async () => {
    const mockEventId = new mongoose.Types.ObjectId();
    const mockEvent = {
      _id: mockEventId,
      eventType: 'formSubmit',
      pathname: '/submit',
      sessionId: 'session-303',
      metadata: { formType: 'content-submission' },
    };

    (AnalyticsEvent.create as jest.Mock).mockResolvedValue(mockEvent);

    const request = new NextRequest('http://localhost:3000/api/analytics', {
      method: 'POST',
      body: JSON.stringify({
        eventType: 'formSubmit',
        pathname: '/submit',
        sessionId: 'session-303',
        metadata: { formType: 'content-submission' },
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
  });

  /**
   * Test 8: Handle database errors gracefully
   */
  it('should handle database errors gracefully', async () => {
    (AnalyticsEvent.create as jest.Mock).mockRejectedValue(
      new Error('Database connection failed')
    );

    const request = new NextRequest('http://localhost:3000/api/analytics', {
      method: 'POST',
      body: JSON.stringify({
        eventType: 'pageView',
        pathname: '/dashboard',
        sessionId: 'session-404',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
  });
});
