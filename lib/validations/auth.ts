/**
 * Zod validation schemas for authentication forms
 * Provides type-safe validation for sign-up and sign-in flows
 */

import { z } from 'zod';

/**
 * Sign Up validation schema
 * Validates user registration input with email, password, and optional firstName/lastName
 */
export const SignUpSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid email address')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long'),
  firstName: z
    .string()
    .trim()
    .optional()
    .default(''),
  lastName: z
    .string()
    .trim()
    .optional()
    .default(''),
});

/**
 * Sign In validation schema
 * Validates user login input with email and password
 */
export const SignInSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid email address')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(1, 'Password is required'),
});

/**
 * TypeScript types inferred from Zod schemas
 * Use these for type-safe form handling
 */
export type SignUpInput = z.infer<typeof SignUpSchema>;
export type SignInInput = z.infer<typeof SignInSchema>;
