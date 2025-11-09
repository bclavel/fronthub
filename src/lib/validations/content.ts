/**
 * Zod validation schemas for content submission
 * Provides type-safe validation for content submission flows
 * Enhanced with user-friendly error messages for better UX
 */

import { z } from 'zod';

/**
 * Content submission validation schema
 * Validates content submission with file upload or external URL
 * Ensures at least one of file or externalUrl is provided
 */
export const ContentSubmissionSchema = z
  .object({
    title: z
      .string()
      .trim()
      .max(200, 'Title must not exceed 200 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, 'Description must not exceed 1000 characters')
      .optional(),
    file: z
      .instanceof(File)
      .refine(
        (file) => file.size <= 50 * 1024 * 1024,
        'File size must not exceed 50MB. Please upload a smaller file.'
      )
      .refine(
        (file) =>
          [
            'application/pdf',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          ].includes(file.type),
        'File type must be PPT, PPTX, or PDF. Please upload a supported file format.'
      )
      .optional(),
    externalUrl: z
      .string()
      .url('Please enter a valid URL (e.g., https://example.com)')
      .trim()
      .optional(),
    tags: z
      .array(z.string().trim().min(1, 'Tag cannot be empty'))
      .max(10, 'You can add up to 10 tags maximum')
      .optional(),
  })
  .refine((data) => data.file || data.externalUrl, {
    message: 'Please provide either a file upload or an external URL',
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
  title: z
    .string()
    .trim()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title must not exceed 200 characters')
    .optional(),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must not exceed 1000 characters')
    .optional(),
  tags: z
    .array(z.string().trim().min(1, 'Tag cannot be empty'))
    .max(10, 'You can add up to 10 tags maximum')
    .optional(),
  type: z
    .enum(['presentation', 'pdf', 'link'], {
      errorMap: () => ({ message: 'Content type must be presentation, pdf, or link' }),
    })
    .optional(),
  externalUrl: z
    .string()
    .url('Please enter a valid URL (e.g., https://example.com)')
    .trim()
    .optional(),
});

/**
 * TypeScript type inferred from update schema
 */
export type ContentUpdateInput = z.infer<typeof ContentUpdateSchema>;
