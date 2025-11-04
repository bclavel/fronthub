/**
 * Tests for file deletion utilities
 * Focus: Graceful handling of missing files
 */

import { deleteFile, deleteThumbnail } from '@/lib/utils/fileDelete';
import { promises as fs } from 'fs';

// Mock fs module
jest.mock('fs', () => ({
  promises: {
    unlink: jest.fn(),
  },
}));

const mockUnlink = fs.unlink as jest.MockedFunction<typeof fs.unlink>;

describe('File Deletion Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('deleteFile', () => {
    it('should delete file successfully', async () => {
      mockUnlink.mockResolvedValue(undefined);

      const result = await deleteFile('/path/to/file.pdf');

      expect(result).toBe(true);
      expect(mockUnlink).toHaveBeenCalledWith('/path/to/file.pdf');
    });

    it('should handle missing file gracefully (no error thrown)', async () => {
      const error = new Error('ENOENT: no such file or directory') as NodeJS.ErrnoException;
      error.code = 'ENOENT';
      mockUnlink.mockRejectedValue(error);

      const result = await deleteFile('/path/to/nonexistent.pdf');

      expect(result).toBe(false);
      // Should not throw error
    });
  });

  describe('deleteThumbnail', () => {
    it('should delete thumbnail with correct naming convention', async () => {
      mockUnlink.mockResolvedValue(undefined);

      const result = await deleteThumbnail('/uploads/test-uuid.pdf');

      expect(result).toBe(true);
      expect(mockUnlink).toHaveBeenCalled();

      // Verify the thumbnail path ends with -thumb.jpg
      const callPath = mockUnlink.mock.calls[0][0] as string;
      expect(callPath).toContain('test-uuid-thumb.jpg');
    });
  });
});
