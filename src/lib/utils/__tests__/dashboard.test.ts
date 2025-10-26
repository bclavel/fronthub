/**
 * Dashboard utilities tests
 * Focused tests for latest and popular content data fetching
 */

// Mock mongoose modules before imports
jest.mock('@/lib/db/mongodb', () => ({
  connectDB: jest.fn(),
}));

jest.mock('@/lib/models/Content', () => ({
  __esModule: true,
  default: {
    find: jest.fn(),
    aggregate: jest.fn(),
  },
}));

import { getLatestContent, getPopularContent } from '../dashboard';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';

describe('Dashboard Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getLatestContent', () => {
    it('should fetch latest 6 content items excluding archived', async () => {
      const mockContent = [
        {
          _id: { toString: () => '1' },
          title: 'Test Content 1',
          submittedAt: new Date(),
          author: {
            _id: { toString: () => 'a1' },
            firstName: 'John',
            lastName: 'Doe',
          },
        },
      ];

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockContent),
      };

      (Content.find as jest.Mock).mockReturnValue(mockQuery);
      (connectDB as jest.Mock).mockResolvedValue(true);

      const result = await getLatestContent();

      expect(connectDB).toHaveBeenCalled();
      expect(Content.find).toHaveBeenCalledWith({ status: { $ne: 'archived' } });
      expect(mockQuery.sort).toHaveBeenCalledWith({ submittedAt: -1 });
      expect(mockQuery.limit).toHaveBeenCalledWith(6);
      expect(mockQuery.populate).toHaveBeenCalledWith(
        'author',
        'firstName lastName email'
      );
      expect(result).toHaveLength(1);
      expect(result[0]._id).toBe('1');
    });

    it('should return empty array on error', async () => {
      (connectDB as jest.Mock).mockRejectedValue(new Error('DB Error'));

      const result = await getLatestContent();

      expect(result).toEqual([]);
    });
  });

  describe('getPopularContent', () => {
    it('should fetch popular content with correct aggregation pipeline', async () => {
      const mockContent = [
        {
          _id: { toString: () => '1' },
          title: 'Popular Content 1',
          viewCount: 100,
          likeCount: 50,
          downloadCount: 25,
          popularityScore: 275, // (100 * 1) + (50 * 3) + (25 * 2)
          author: {
            _id: { toString: () => 'a1' },
            firstName: 'Jane',
            lastName: 'Smith',
          },
        },
      ];

      (Content.aggregate as jest.Mock).mockResolvedValue(mockContent);
      (connectDB as jest.Mock).mockResolvedValue(true);

      const result = await getPopularContent();

      expect(connectDB).toHaveBeenCalled();
      expect(Content.aggregate).toHaveBeenCalled();

      // Verify aggregation pipeline structure
      const pipeline = (Content.aggregate as jest.Mock).mock.calls[0][0];
      expect(pipeline[0].$match.status).toEqual({ $ne: 'archived' });
      expect(pipeline[0].$match.submittedAt).toBeDefined();
      expect(pipeline[3].$limit).toBe(4);

      expect(result).toHaveLength(1);
      expect(result[0]._id).toBe('1');
    });

    it('should filter content from last 1 year only', async () => {
      (Content.aggregate as jest.Mock).mockResolvedValue([]);
      (connectDB as jest.Mock).mockResolvedValue(true);

      await getPopularContent();

      const pipeline = (Content.aggregate as jest.Mock).mock.calls[0][0];
      const matchStage = pipeline[0].$match;
      const submittedAtFilter = matchStage.submittedAt.$gte;

      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

      // Check that the date is approximately one year ago (within 1 second)
      expect(Math.abs(submittedAtFilter.getTime() - oneYearAgo.getTime())).toBeLessThan(
        1000
      );
    });

    it('should return empty array on error', async () => {
      (connectDB as jest.Mock).mockRejectedValue(new Error('DB Error'));

      const result = await getPopularContent();

      expect(result).toEqual([]);
    });
  });
});
