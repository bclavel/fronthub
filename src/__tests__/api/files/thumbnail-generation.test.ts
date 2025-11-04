/**
 * @jest-environment node
 *
 * Tests for thumbnail generation service and API endpoint
 * Focus: Thumbnail creation and status updates
 */

import { POST } from '@/app/api/files/generate-thumbnail/route';
import { connectDB } from '@/lib/db/mongodb';

// Mock dependencies BEFORE importing the module that uses them
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/services/thumbnailService', () => ({
  generateThumbnail: jest.fn(),
}));

// Import after mocking
import { generateThumbnail } from '@/lib/services/thumbnailService';

const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;
const mockGenerateThumbnail = generateThumbnail as jest.MockedFunction<
  typeof generateThumbnail
>;

describe('POST /api/files/generate-thumbnail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectDB.mockResolvedValue(undefined as any);
  });

  it('should accept valid thumbnail generation request', async () => {
    mockGenerateThumbnail.mockResolvedValue(undefined);

    const request = {
      json: async () => ({
        fileUrl: '/uploads/test-uuid.pdf',
        contentId: '507f1f77bcf86cd799439011',
      }),
    } as any;

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(202); // 202 Accepted
    expect(data.success).toBe(true);
    expect(data.message).toBe('Thumbnail generation started');
  });

  it('should return 400 for missing fileUrl', async () => {
    const request = {
      json: async () => ({
        contentId: '507f1f77bcf86cd799439011',
      }),
    } as any;

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.errors).toBeDefined();
    expect(data.errors[0].field).toBe('fileUrl');
  });

  it('should return 400 for missing contentId', async () => {
    const request = {
      json: async () => ({
        fileUrl: '/uploads/test-uuid.pdf',
      }),
    } as any;

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.errors).toBeDefined();
    expect(data.errors[0].field).toBe('contentId');
  });
});
