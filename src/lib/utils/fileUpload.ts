/**
 * File upload utility functions
 * Handles file validation, unique naming, and disk storage for content submissions
 */

import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

/**
 * Generates a unique filename using UUID to prevent collisions
 * @param originalName - Original filename from upload
 * @returns UUID-based filename with original extension preserved
 */
export function generateUniqueFileName(originalName: string): string {
  const extension = path.extname(originalName);
  const uuid = randomUUID();
  return `${uuid}${extension}`;
}

/**
 * Validates file type against allowed types (PPT, PPTX, PDF)
 * @param file - File object to validate
 * @returns true if file type is valid, false otherwise
 */
export function validateFileType(file: File): boolean {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ];

  return allowedTypes.includes(file.type);
}

/**
 * Validates file size against maximum allowed size
 * @param file - File object to validate
 * @param maxSizeMB - Maximum file size in megabytes (default 50MB)
 * @returns true if file size is within limit, false otherwise
 */
export function validateFileSize(file: File, maxSizeMB: number = 50): boolean {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
}

/**
 * Saves uploaded file to disk in /public/uploads directory
 * @param file - File object to save
 * @param fileName - Unique filename to use for storage
 * @returns Promise resolving to the file URL path
 * @throws Error if file system operations fail
 */
export async function saveFileToDisk(
  file: File,
  fileName: string
): Promise<string> {
  try {
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');

    // Ensure uploads directory exists
    await fs.mkdir(uploadsDir, { recursive: true });

    const filePath = path.join(uploadsDir, fileName);

    // Convert File to Buffer and write to disk
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(filePath, buffer);

    // Return URL path for public access
    return `/uploads/${fileName}`;
  } catch (error) {
    throw new Error(
      `Failed to save file to disk: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Detects content type from file extension
 * @param fileName - Filename with extension
 * @returns Content type ('presentation' or 'pdf')
 */
export function detectContentType(
  fileName: string
): 'presentation' | 'pdf' {
  const extension = path.extname(fileName).toLowerCase();

  if (extension === '.ppt' || extension === '.pptx') {
    return 'presentation';
  }

  if (extension === '.pdf') {
    return 'pdf';
  }

  // Default to presentation if unknown (should not reach here with proper validation)
  return 'presentation';
}
