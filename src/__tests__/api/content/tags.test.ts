/**
 * Tests for GET /api/content/tags endpoint
 * Covers critical API behaviors for tag fetching
 *
 * @jest-environment node
 */

import { GET } from '@/app/api/content/tags/route';
import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { getUniqueTags } from '@/lib/utils/tags';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/utils/tags');

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockGetUniqueTags = getUniqueTags as jest.MockedFunction<
  typeof getUniqueTags
>;

describe('GET /api/content/tags', () => {
  const mockSession = {
    user: {
      id: 'user123',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should require authentication', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest('http://localhost/api/content/tags', {
      method: 'GET',
    });

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  it('should successfully fetch unique tags', async () => {
    mockGetServerSession.mockResolvedValue(mockSession);
    mockGetUniqueTags.mockResolvedValue(['javascript', 'react', 'typescript']);

    const request = new NextRequest('http://localhost/api/content/tags', {
      method: 'GET',
    });

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toEqual(['javascript', 'react', 'typescript']);
    expect(mockGetUniqueTags).toHaveBeenCalled();
  });
});
