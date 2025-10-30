/**
 * Zod validation schemas for comment operations
 * Provides type-safe validation for comment creation
 */

import { z } from 'zod';

/**
 * Comment creation validation schema
 * Validates comment text and optional parentId for threading
 */
export const CommentCreateSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Comment text must be at least 1 character')
    .max(1000, 'Comment text must not exceed 1000 characters'),
  parentId: z
    .string()
    .optional()
    .refine(
      (val) => !val || val.length === 24,
      'Parent ID must be a valid ObjectId'
    ),
});

/**
 * TypeScript type inferred from Zod schema
 * Use this for type-safe comment creation
 */
export type CommentCreateInput = z.infer<typeof CommentCreateSchema>;
