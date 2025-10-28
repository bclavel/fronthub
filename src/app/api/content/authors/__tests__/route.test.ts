/**
 * Tests for GET /api/content/authors endpoint
 * Tests authentication, authors list retrieval, search functionality, and uniqueness
 * @jest-environment node
 */

import { GET } from '../route';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import User from '@/lib/models/User';
import { NextRequest } from 'next/server';

// Mock dependencies
jest.mock('next-auth');
jest.mock('@/lib/db/mongodb');
jest.mock('@/lib/models/Content');
jest.mock('@/lib/models/User');

const mockGetServerSession = getServerSession as jest.MockedFunction<
  typeof getServerSession
>;
const mockConnectDB = connectDB as jest.MockedFunction<typeof connectDB>;

describe('GET /api/content/authors', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Test 1: Authentication requirement
   * Verifies that unauthenticated requests return 401
   */
  it('should return 401 when user is not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/content/authors');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Authentication required');
  });

  /**
   * Test 2: Fetch list of authors successfully
   * Verifies authenticated users can fetch unique list of authors
   */
  it('should return list of unique authors when authenticated', async () => {
    const mockSession = {
      user: { id: 'user123', email: 'test@example.com' },
    };
    mockGetServerSession.mockResolvedValue(mockSession);
    mockConnectDB.mockResolvedValue(undefined);

    // Mock Content.distinct to return unique author IDs
    const mockAuthorIds = ['author1', 'author2', 'author3'];
    (Content.distinct as jest.Mock).mockResolvedValue(mockAuthorIds);

    // Mock User.find to return author data
    const mockAuthors = [
      { _id: 'author1', firstName: 'John', lastName: 'Doe' },
      { _id: 'author2', firstName: 'Jane', lastName: 'Smith' },
      { _id: 'author3', firstName: 'Bob', lastName: 'Johnson' },
    ];

    const mockLean = jest.fn().mockResolvedValue(mockAuthors);
    const mockSelect = jest.fn().mockReturnValue({ lean: mockLean });
    const mockSort = jest.fn().mockReturnValue({ select: mockSelect });
    (User.find as jest.Mock).mockReturnValue({ sort: mockSort });

    const request = new NextRequest('http://localhost:3000/api/content/authors');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(3);

    // Verify authors are sorted alphabetically: Bob Johnson, Jane Smith, John Doe
    expect(data.data[0].name).toBe('Bob Johnson');
    expect(data.data[1].name).toBe('Jane Smith');
    expect(data.data[2].name).toBe('John Doe');

    expect(Content.distinct).toHaveBeenCalledWith('author');
  });

  /**
   * Test 3: Authors are unique (no duplicates)
   * Verifies that Content.distinct ensures no duplicate authors
   */
  it('should return unique authors only (no duplicates)', async () => {
    const mockSession = {
      user: { id: 'user123', email: 'test@example.com' },
    };
    mockGetServerSession.mockResolvedValue(mockSession);
    mockConnectDB.mockResolvedValue(undefined);

    // Content.distinct inherently returns unique IDs
    const mockAuthorIds = ['author1', 'author2'];
    (Content.distinct as jest.Mock).mockResolvedValue(mockAuthorIds);

    const mockAuthors = [
      { _id: 'author1', firstName: 'John', lastName: 'Doe' },
      { _id: 'author2', firstName: 'Jane', lastName: 'Smith' },
    ];

    const mockLean = jest.fn().mockResolvedValue(mockAuthors);
    const mockSelect = jest.fn().mockReturnValue({ lean: mockLean });
    const mockSort = jest.fn().mockReturnValue({ select: mockSelect });
    (User.find as jest.Mock).mockReturnValue({ sort: mockSort });

    const request = new NextRequest('http://localhost:3000/api/content/authors');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(2);

    // Verify no duplicate IDs
    const ids = data.data.map((author: any) => author.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  /**
   * Test 4: Search filter by first name
   * Verifies search functionality filters authors by first name
   */
  it('should filter authors by first name when search parameter provided', async () => {
    const mockSession = {
      user: { id: 'user123', email: 'test@example.com' },
    };
    mockGetServerSession.mockResolvedValue(mockSession);
    mockConnectDB.mockResolvedValue(undefined);

    const mockAuthorIds = ['author1', 'author2'];
    (Content.distinct as jest.Mock).mockResolvedValue(mockAuthorIds);

    // Mock filtered results
    const mockAuthors = [
      { _id: 'author1', firstName: 'John', lastName: 'Doe' },
    ];

    const mockLean = jest.fn().mockResolvedValue(mockAuthors);
    const mockSelect = jest.fn().mockReturnValue({ lean: mockLean });
    const mockSort = jest.fn().mockReturnValue({ select: mockSelect });
    (User.find as jest.Mock).mockReturnValue({ sort: mockSort });

    const request = new NextRequest(
      'http://localhost:3000/api/content/authors?search=john'
    );
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(1);
    expect(data.data[0].name).toBe('John Doe');

    // Verify User.find was called with search filter
    expect(User.find).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: { $in: mockAuthorIds },
        $or: [
          { firstName: { $regex: 'john', $options: 'i' } },
          { lastName: { $regex: 'john', $options: 'i' } },
        ],
      })
    );
  });

  /**
   * Test 5: Search filter by last name
   * Verifies search functionality filters authors by last name
   */
  it('should filter authors by last name when search parameter provided', async () => {
    const mockSession = {
      user: { id: 'user123', email: 'test@example.com' },
    };
    mockGetServerSession.mockResolvedValue(mockSession);
    mockConnectDB.mockResolvedValue(undefined);

    const mockAuthorIds = ['author1', 'author2'];
    (Content.distinct as jest.Mock).mockResolvedValue(mockAuthorIds);

    const mockAuthors = [
      { _id: 'author2', firstName: 'Jane', lastName: 'Smith' },
    ];

    const mockLean = jest.fn().mockResolvedValue(mockAuthors);
    const mockSelect = jest.fn().mockReturnValue({ lean: mockLean });
    const mockSort = jest.fn().mockReturnValue({ select: mockSelect });
    (User.find as jest.Mock).mockReturnValue({ sort: mockSort });

    const request = new NextRequest(
      'http://localhost:3000/api/content/authors?search=smith'
    );
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(1);
    expect(data.data[0].name).toBe('Jane Smith');
  });

  /**
   * Test 6: Only authors with content are returned
   * Verifies that only authors who have submitted content are included
   */
  it('should return only authors who have submitted content', async () => {
    const mockSession = {
      user: { id: 'user123', email: 'test@example.com' },
    };
    mockGetServerSession.mockResolvedValue(mockSession);
    mockConnectDB.mockResolvedValue(undefined);

    // Content.distinct returns only authors who have submitted content
    const mockAuthorIds = ['author1', 'author2'];
    (Content.distinct as jest.Mock).mockResolvedValue(mockAuthorIds);

    const mockAuthors = [
      { _id: 'author1', firstName: 'John', lastName: 'Doe' },
      { _id: 'author2', firstName: 'Jane', lastName: 'Smith' },
    ];

    const mockLean = jest.fn().mockResolvedValue(mockAuthors);
    const mockSelect = jest.fn().mockReturnValue({ lean: mockLean });
    const mockSort = jest.fn().mockReturnValue({ select: mockSelect });
    (User.find as jest.Mock).mockReturnValue({ sort: mockSort });

    const request = new NextRequest('http://localhost:3000/api/content/authors');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);

    // Verify Content.distinct was used to get only authors with content
    expect(Content.distinct).toHaveBeenCalledWith('author');

    // Verify User.find filters by the returned author IDs
    expect(User.find).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: { $in: mockAuthorIds },
      })
    );
  });

  /**
   * Test 7: Authors sorted alphabetically by name
   * Verifies authors are returned in alphabetical order by full name
   */
  it('should return authors sorted alphabetically by full name', async () => {
    const mockSession = {
      user: { id: 'user123', email: 'test@example.com' },
    };
    mockGetServerSession.mockResolvedValue(mockSession);
    mockConnectDB.mockResolvedValue(undefined);

    const mockAuthorIds = ['author1', 'author2', 'author3'];
    (Content.distinct as jest.Mock).mockResolvedValue(mockAuthorIds);

    // Mock authors in unsorted order
    const mockAuthors = [
      { _id: 'author2', firstName: 'Jane', lastName: 'Smith' },
      { _id: 'author3', firstName: 'Alice', lastName: 'Brown' },
      { _id: 'author1', firstName: 'John', lastName: 'Doe' },
    ];

    const mockLean = jest.fn().mockResolvedValue(mockAuthors);
    const mockSelect = jest.fn().mockReturnValue({ lean: mockLean });
    const mockSort = jest.fn().mockReturnValue({ select: mockSelect });
    (User.find as jest.Mock).mockReturnValue({ sort: mockSort });

    const request = new NextRequest('http://localhost:3000/api/content/authors');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);

    // Verify authors are sorted alphabetically by full name
    expect(data.data[0].name).toBe('Alice Brown');
    expect(data.data[1].name).toBe('Jane Smith');
    expect(data.data[2].name).toBe('John Doe');
  });

  /**
   * Test 8: Handle server errors gracefully
   * Verifies that server errors return 500 with proper error message
   */
  it('should handle server errors gracefully and return 500', async () => {
    const mockSession = {
      user: { id: 'user123', email: 'test@example.com' },
    };
    mockGetServerSession.mockResolvedValue(mockSession);
    mockConnectDB.mockRejectedValue(new Error('Database connection failed'));

    const request = new NextRequest('http://localhost:3000/api/content/authors');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toBeTruthy();
  });
});
