/**
 * Zod validation schemas for authentication forms
 * Provides type-safe validation for sign-up and sign-in flows
 * Enhanced with user-friendly error messages for better UX
 */

import { z } from 'zod';

/**
 * Sign Up validation schema
 * Validates user registration input with email, password, and optional firstName/lastName
 */
export const SignUpSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address (e.g., name@example.com)')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long for security')
    .max(100, 'Password must not exceed 100 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  firstName: z
    .string()
    .trim()
    .min(1, 'First name is required')
    .max(50, 'First name must not exceed 50 characters')
    .optional()
    .default(''),
  lastName: z
    .string()
    .trim()
    .min(1, 'Last name is required')
    .max(50, 'Last name must not exceed 50 characters')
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
    .min(1, 'Email is required')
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
