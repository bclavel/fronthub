/**
 * Zod validation schemas for content submission
 * Provides type-safe validation for content submission flows
 */

import { z } from 'zod';

/**
 * Content submission validation schema
 * Validates content submission with file upload or external URL
 * Ensures at least one of file or externalUrl is provided
 */
export const ContentSubmissionSchema = z
  .object({
    title: z.string().trim().optional(),
    description: z.string().trim().optional(),
    file: z
      .instanceof(File)
      .refine(
        (file) => file.size <= 50 * 1024 * 1024,
        'File size must not exceed 50MB'
      )
      .refine(
        (file) =>
          [
            'application/pdf',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          ].includes(file.type),
        'File type must be PPT, PPTX, or PDF'
      )
      .optional(),
    externalUrl: z
      .string()
      .url('Please enter a valid URL')
      .trim()
      .optional(),
    tags: z.array(z.string().trim()).optional(),
  })
  .refine((data) => data.file || data.externalUrl, {
    message: 'Either file upload or external URL is required',
    path: ['file'],
  });

/**
 * TypeScript type inferred from Zod schema
 * Use this for type-safe form handling
 */
export type ContentSubmissionInput = z.infer<typeof ContentSubmissionSchema>;

/**
 * Content update validation schema (for PATCH endpoint)
 * More flexible than submission schema - doesn't require file or URL
 * Allows partial updates of content fields
 */
export const ContentUpdateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').optional(),
  description: z.string().trim().optional(),
  tags: z.array(z.string().trim()).optional(),
  type: z.enum(['presentation', 'pdf', 'link']).optional(),
  externalUrl: z.string().url('Please enter a valid URL').trim().optional(),
});

/**
 * TypeScript type inferred from update schema
 */
export type ContentUpdateInput = z.infer<typeof ContentUpdateSchema>;
