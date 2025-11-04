/**
 * File deletion utility functions
 * Handles deletion of uploaded files and thumbnails from the filesystem
 * Used in content deletion hooks and cleanup operations
 */

import { promises as fs } from 'fs';
import path from 'path';

/**
 * Deletes a file from the filesystem
 * Handles cases where file doesn't exist gracefully (no error thrown)
 * @param filePath - Full path to the file to delete
 * @returns Promise resolving to true if deleted, false if file didn't exist
 */
export async function deleteFile(filePath: string): Promise<boolean> {
  try {
    await fs.unlink(filePath);
    console.log(`File deleted successfully: ${filePath}`);
    return true;
  } catch (error) {
    // Check if error is because file doesn't exist (ENOENT)
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      console.log(`File not found, skipping deletion: ${filePath}`);
      return false;
    }

    // Log other errors but don't throw (graceful degradation)
    console.error(`Error deleting file ${filePath}:`, error);
    return false;
  }
}

/**
 * Deletes the thumbnail associated with a file URL
 * Derives thumbnail path from original file URL using {uuid}-thumb.jpg naming
 * @param fileUrl - URL path to the original file (e.g., /uploads/uuid.pdf)
 * @returns Promise resolving to true if deleted, false if thumbnail didn't exist
 */
export async function deleteThumbnail(fileUrl: string): Promise<boolean> {
  try {
    // Extract filename from URL
    const fileName = path.basename(fileUrl);
    const nameWithoutExt = path.parse(fileName).name;

    // Construct thumbnail path with {uuid}-thumb.jpg naming convention
    const thumbnailFileName = `${nameWithoutExt}-thumb.jpg`;
    const thumbnailPath = path.join(
      process.cwd(),
      'public',
      'uploads',
      thumbnailFileName
    );

    return await deleteFile(thumbnailPath);
  } catch (error) {
    console.error('Error in deleteThumbnail:', error);
    return false;
  }
}

/**
 * Deletes a converted PDF file from the converted directory
 * @param fileUrl - URL path to the original file
 * @returns Promise resolving to true if deleted, false if file didn't exist
 */
export async function deleteConvertedPdf(fileUrl: string): Promise<boolean> {
  try {
    const fileName = path.basename(fileUrl);
    const nameWithoutExt = path.parse(fileName).name;

    const convertedPdfPath = path.join(
      process.cwd(),
      'public',
      'uploads',
      'converted',
      `${nameWithoutExt}.pdf`
    );

    return await deleteFile(convertedPdfPath);
  } catch (error) {
    // Silently handle - converted PDF may not exist for all file types
    return false;
  }
}
