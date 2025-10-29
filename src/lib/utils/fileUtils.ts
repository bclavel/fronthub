/**
 * File management utility functions
 * Handles file deletion from the uploads directory
 */

import { promises as fs } from 'fs';
import path from 'path';

/**
 * Deletes a file from the /public/uploads directory
 * Handles missing files gracefully by logging a warning instead of throwing
 * @param filePath - File path relative to /uploads (e.g., "/uploads/file.pdf")
 * @returns Promise that resolves when deletion completes or file doesn't exist
 */
export async function deleteFile(filePath: string): Promise<void> {
  if (!filePath) {
    console.warn('deleteFile called with empty filePath');
    return;
  }

  try {
    // Extract filename from path (handle both /uploads/file.pdf and file.pdf formats)
    const fileName = filePath.startsWith('/uploads/')
      ? filePath.replace('/uploads/', '')
      : filePath.replace('uploads/', '');

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    const fullPath = path.join(uploadsDir, fileName);

    // Check if file exists before attempting deletion
    try {
      await fs.access(fullPath);
      await fs.unlink(fullPath);
      console.log(`Successfully deleted file: ${fileName}`);
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        // File doesn't exist - log warning but don't throw
        console.warn(`File not found, already deleted: ${fileName}`);
      } else {
        // Other errors (permission issues, etc.) - log but don't throw
        console.warn(`Failed to delete file ${fileName}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Unexpected error in deleteFile:', error);
    // Don't throw - graceful degradation
  }
}

/**
 * Deletes multiple files from the /public/uploads directory
 * Handles missing files gracefully by logging warnings
 * @param filePaths - Array of file paths to delete
 * @returns Promise that resolves when all deletions complete
 */
export async function deleteFiles(filePaths: string[]): Promise<void> {
  if (!filePaths || filePaths.length === 0) {
    return;
  }

  // Delete all files in parallel
  const deletePromises = filePaths
    .filter((path) => path && path.trim().length > 0)
    .map((filePath) => deleteFile(filePath));

  await Promise.all(deletePromises);
}
